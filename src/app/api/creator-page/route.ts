import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let page = await prisma.creatorPage.findUnique({
    where: { workspaceId: auth.workspace.id },
    include: { links: { orderBy: { sortOrder: "asc" } } },
  });

  if (!page) {
    page = await prisma.creatorPage.create({
      data: {
        workspaceId: auth.workspace.id,
        slug: auth.workspace.slug,
        displayName: auth.user.name,
        headline: "Digital Creator",
        bio: "Welcome to my creator storefront.",
      },
      include: { links: { orderBy: { sortOrder: "asc" } } },
    });
  }

  return NextResponse.json({ page });
}

export async function PATCH(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const page = await prisma.creatorPage.update({
    where: { workspaceId: auth.workspace.id },
    data: {
      displayName: body.displayName ?? undefined,
      headline: body.headline ?? undefined,
      bio: body.bio ?? undefined,
      accentColor: body.accentColor ?? undefined,
      isPublished: typeof body.isPublished === "boolean" ? body.isPublished : undefined,
      slug: body.slug ? String(body.slug).toLowerCase().replace(/[^a-z0-9-]/g, "-") : undefined,
    },
    include: { links: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ page });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const page = await prisma.creatorPage.findUnique({
    where: { workspaceId: auth.workspace.id },
  });
  if (!page) return NextResponse.json({ error: "Creator page not found" }, { status: 404 });

  const link = await prisma.creatorPageLink.create({
    data: {
      creatorPageId: page.id,
      title: String(body.title || "New Link"),
      url: String(body.url || "https://tyrolo.io"),
      category: String(body.category || "SOCIAL"),
      badge: body.badge ? String(body.badge) : null,
      sortOrder: Number(body.sortOrder ?? 10),
    },
  });

  return NextResponse.json({ link }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const linkId = searchParams.get("linkId");
  if (!linkId) return NextResponse.json({ error: "Missing linkId" }, { status: 400 });

  const page = await prisma.creatorPage.findUnique({
    where: { workspaceId: auth.workspace.id },
  });
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.creatorPageLink.deleteMany({
    where: { id: linkId, creatorPageId: page.id },
  });
  return NextResponse.json({ ok: true });
}
