import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildFfmpegCommand } from "@/lib/ffmpeg";
import { completeJob, enqueueJob } from "@/lib/queue";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [projects, videoAssets] = await Promise.all([
    prisma.videoProject.findMany({
      where: { workspaceId: auth.workspace.id },
      include: { sourceAsset: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.mediaAsset.findMany({
      where: { workspaceId: auth.workspace.id, mediaType: "VIDEO" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ projects, videoAssets });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Project title is required" }, { status: 400 });

  const sourceAssetId = body.sourceAssetId ? String(body.sourceAssetId) : null;
  let sourceFileName = "input-video.mp4";
  if (sourceAssetId) {
    const asset = await prisma.mediaAsset.findFirst({
      where: { id: sourceAssetId, workspaceId: auth.workspace.id },
    });
    if (asset) sourceFileName = asset.fileName;
  }

  const aspectRatio = String(body.aspectRatio || "9:16");
  const trimStartSec = Number(body.trimStartSec ?? 0);
  const trimEndSec = Number(body.trimEndSec ?? 30);
  const subtitles = Array.isArray(body.subtitles) ? body.subtitles : [];

  const ffmpegCommand = buildFfmpegCommand({
    inputFileName: sourceFileName,
    aspectRatio,
    trimStartSec,
    trimEndSec,
    hasSubtitles: subtitles.length > 0,
  });

  const job = await enqueueJob({
    workspaceId: auth.workspace.id,
    queueName: "VIDEO_PROCESSING",
    payload: { title, aspectRatio, ffmpegCommand },
  });

  const project = await prisma.videoProject.create({
    data: {
      workspaceId: auth.workspace.id,
      sourceAssetId,
      title,
      aspectRatio,
      trimStartSec,
      trimEndSec,
      subtitlesJson: JSON.stringify(subtitles),
      status: "SIMULATED_READY",
      ffmpegCommand,
    },
    include: { sourceAsset: true },
  });

  await completeJob(job.id, { projectId: project.id, status: "SIMULATED_READY" });

  return NextResponse.json({ project }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.videoProject.deleteMany({
    where: { id, workspaceId: auth.workspace.id },
  });
  return NextResponse.json({ ok: true });
}
