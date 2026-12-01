import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteStoredFile, saveUploadedFile } from "@/lib/storage";
import { checkPlanQuota } from "@/lib/plans";

export async function GET(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const folderId = searchParams.get("folderId");
  const q = (searchParams.get("q") || "").trim();
  const mediaType = searchParams.get("type");

  const [folders, assets] = await Promise.all([
    prisma.contentFolder.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.mediaAsset.findMany({
      where: {
        workspaceId: auth.workspace.id,
        ...(folderId ? { folderId } : {}),
        ...(mediaType && mediaType !== "ALL" ? { mediaType } : {}),
        ...(q ? { title: { contains: q } } : {}),
      },
      include: { folder: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ folders, assets });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const contentType = req.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const body = await req.json();
    if (body.action === "CREATE_FOLDER") {
      if (!body.name || typeof body.name !== "string") {
        return NextResponse.json({ error: "Folder name required" }, { status: 400 });
      }
      const folder = await prisma.contentFolder.create({
        data: {
          workspaceId: auth.workspace.id,
          name: body.name.trim(),
          color: body.color || "#7657FF",
        },
      });
      return NextResponse.json({ folder }, { status: 201 });
    }
    return NextResponse.json({ error: "Unsupported JSON action" }, { status: 400 });
  }

  const formData = await req.formData();
  const quota = await checkPlanQuota(auth.workspace.id, auth.workspace.plan, "UPLOAD");
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason, upgradeRequired: true, quota }, { status: 403 });
  }
  const file = formData.get("file");
  const title = String(formData.get("title") || "").trim();
  const folderId = formData.get("folderId") ? String(formData.get("folderId")) : null;
  const tagsRaw = String(formData.get("tags") || "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const stored = await saveUploadedFile({
    workspaceId: auth.workspace.id,
    fileName: file.name,
    buffer,
    contentType: file.type || "application/octet-stream",
  });

  const mime = file.type || "application/octet-stream";
  const mediaType = mime.startsWith("video/")
    ? "VIDEO"
    : mime.startsWith("audio/")
      ? "AUDIO"
      : "IMAGE";

  const tags = tagsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const asset = await prisma.mediaAsset.create({
    data: {
      workspaceId: auth.workspace.id,
      folderId: folderId || null,
      title: title || file.name,
      fileName: file.name,
      storageKey: stored.storageKey,
      publicUrl: stored.publicUrl,
      mimeType: mime,
      mediaType,
      sizeBytes: stored.sizeBytes,
      tags: JSON.stringify(tags),
      metadataJson: JSON.stringify({ driver: stored.driver }),
    },
    include: { folder: true },
  });

  return NextResponse.json({ asset }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const asset = await prisma.mediaAsset.findFirst({
    where: { id, workspaceId: auth.workspace.id },
  });
  if (!asset) return NextResponse.json({ error: "Asset not found" }, { status: 404 });

  if (!asset.storageKey.startsWith("demo/")) {
    await deleteStoredFile(asset.storageKey);
  }
  await prisma.mediaAsset.delete({ where: { id: asset.id } });
  return NextResponse.json({ ok: true });
}
