import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { dispatchToPlatform } from "@/lib/integrations/social";
import { completeJob, enqueueJob } from "@/lib/queue";
import { checkPlanQuota } from "@/lib/plans";

const createPostSchema = z.object({
  title: z.string().min(2).max(160),
  baseCaption: z.string().min(1).max(5000),
  mediaAssetId: z.string().nullable().optional(),
  mode: z.enum(["DRAFT", "SCHEDULE", "PUBLISH_NOW"]),
  scheduledAt: z.string().optional(),
  targets: z
    .array(
      z.object({
        socialAccountId: z.string(),
        customTitle: z.string().optional(),
        customCaption: z.string().optional(),
        tags: z.array(z.string()).optional(),
      })
    )
    .min(1),
});

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const posts = await prisma.contentPost.findMany({
    where: { workspaceId: auth.workspace.id },
    include: {
      mediaAsset: true,
      targets: {
        include: {
          socialAccount: {
            select: {
              id: true,
              platform: true,
              handle: true,
              connectionMode: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid post payload", issues: parsed.error.issues }, { status: 400 });
  }

  const workspaceId = auth.workspace.id;
  if (parsed.data.mode === "SCHEDULE" || parsed.data.mode === "PUBLISH_NOW") {
    const quota = await checkPlanQuota(workspaceId, auth.workspace.plan, "SCHEDULE");
    if (!quota.allowed) {
      return NextResponse.json({ error: quota.reason, upgradeRequired: true, quota }, { status: 403 });
    }
  }
  const accountIds = parsed.data.targets.map((t) => t.socialAccountId);
  const accounts = await prisma.socialAccount.findMany({
    where: { id: { in: accountIds }, workspaceId },
  });
  const accountMap = new Map(accounts.map((a) => [a.id, a]));

  if (accounts.length === 0) {
    return NextResponse.json({ error: "Select at least one valid social account" }, { status: 400 });
  }

  const scheduledDate =
    parsed.data.mode === "SCHEDULE" && parsed.data.scheduledAt
      ? new Date(parsed.data.scheduledAt)
      : null;

  const initialStatus =
    parsed.data.mode === "DRAFT"
      ? "DRAFT"
      : parsed.data.mode === "SCHEDULE"
        ? "SCHEDULED"
        : "PROCESSING";

  const post = await prisma.contentPost.create({
    data: {
      workspaceId,
      mediaAssetId: parsed.data.mediaAssetId || null,
      title: parsed.data.title,
      baseCaption: parsed.data.baseCaption,
      status: initialStatus,
      scheduledAt: scheduledDate,
    },
  });

  const job = await enqueueJob({
    workspaceId,
    queueName: "PUBLISHING",
    payload: { postId: post.id, mode: parsed.data.mode },
    runAt: scheduledDate ?? new Date(),
  });

  let anySimulated = false;
  let anyPublished = false;
  let anyFailed = false;

  for (const t of parsed.data.targets) {
    const acc = accountMap.get(t.socialAccountId);
    if (!acc) continue;

    if (parsed.data.mode === "PUBLISH_NOW") {
      const result = await dispatchToPlatform({
        platform: acc.platform,
        connectionMode: acc.connectionMode,
        hasAccessToken: Boolean(acc.accessToken),
        accessToken: acc.accessToken,
        title: t.customTitle || parsed.data.title,
        caption: t.customCaption || parsed.data.baseCaption,
      });

      if (result.status === "SIMULATED_SENT") anySimulated = true;
      if (result.status === "PUBLISHED") anyPublished = true;
      if (result.status === "FAILED") anyFailed = true;

      await prisma.postTarget.create({
        data: {
          postId: post.id,
          socialAccountId: acc.id,
          platform: acc.platform,
          customTitle: t.customTitle || parsed.data.title,
          customCaption: t.customCaption || parsed.data.baseCaption,
          tags: JSON.stringify(t.tags ?? []),
          deliveryMode: result.deliveryMode,
          status: result.status,
          externalPostId: result.externalPostId,
          errorMessage: result.status === "FAILED" ? result.message : null,
          publishedAt: result.status !== "FAILED" ? new Date() : null,
        },
      });
    } else {
      await prisma.postTarget.create({
        data: {
          postId: post.id,
          socialAccountId: acc.id,
          platform: acc.platform,
          customTitle: t.customTitle || parsed.data.title,
          customCaption: t.customCaption || parsed.data.baseCaption,
          tags: JSON.stringify(t.tags ?? []),
          deliveryMode: acc.connectionMode === "OAUTH_CONNECTED" ? "OFFICIAL_API" : "SIMULATED",
          status: parsed.data.mode === "SCHEDULE" ? "SCHEDULED" : "PENDING",
        },
      });
    }
  }

  let finalStatus = initialStatus;
  if (parsed.data.mode === "PUBLISH_NOW") {
    finalStatus = anyPublished ? "PUBLISHED" : anySimulated ? "SIMULATED_PUBLISHED" : anyFailed ? "FAILED" : "SIMULATED_PUBLISHED";
    await prisma.contentPost.update({
      where: { id: post.id },
      data: {
        status: finalStatus,
        publishedAt: anyFailed && !anySimulated && !anyPublished ? null : new Date(),
      },
    });
    await completeJob(job.id, { postId: post.id, finalStatus });

    await prisma.notification.create({
      data: {
        workspaceId,
        title: finalStatus === "SIMULATED_PUBLISHED" ? "Simulated Publish Completed" : "Publish Job Processed",
        body: `'${parsed.data.title}' processed with status ${finalStatus}.`,
        category: "PUBLISHING",
      },
    });
  }

  const fullPost = await prisma.contentPost.findUnique({
    where: { id: post.id },
    include: { targets: true, mediaAsset: true },
  });

  return NextResponse.json({ post: fullPost }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.contentPost.deleteMany({
    where: { id, workspaceId: auth.workspace.id },
  });
  return NextResponse.json({ ok: true });
}
