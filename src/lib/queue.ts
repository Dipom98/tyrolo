import { prisma } from "./prisma";
import { dispatchToPlatform } from "./integrations/social";

export type QueueName = "PUBLISHING" | "VIDEO_PROCESSING" | "ANALYTICS_SYNC" | "AUTOMATION";

export async function enqueueJob(params: {
  workspaceId: string;
  queueName: QueueName;
  payload: Record<string, unknown>;
  runAt?: Date;
}) {
  return prisma.backgroundJob.create({
    data: {
      workspaceId: params.workspaceId,
      queueName: params.queueName,
      payloadJson: JSON.stringify(params.payload),
      status: "PENDING",
      runAt: params.runAt ?? new Date(),
    },
  });
}

export async function completeJob(jobId: string, result: Record<string, unknown>) {
  return prisma.backgroundJob.update({
    where: { id: jobId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      resultJson: JSON.stringify(result),
    },
  });
}

export async function processDueScheduledPosts(workspaceId?: string) {
  const now = new Date();
  const duePosts = await prisma.contentPost.findMany({
    where: {
      ...(workspaceId ? { workspaceId } : {}),
      status: "SCHEDULED",
      scheduledAt: { lte: now },
    },
    include: {
      targets: {
        include: { socialAccount: true },
      },
    },
  });

  let processedCount = 0;

  for (const post of duePosts) {
    let anyPublished = false;
    let anySimulated = false;

    for (const target of post.targets) {
      const result = await dispatchToPlatform({
        platform: target.platform,
        connectionMode: target.socialAccount.connectionMode,
        hasAccessToken: Boolean(target.socialAccount.accessToken),
        accessToken: target.socialAccount.accessToken,
        title: target.customTitle ?? post.title,
        caption: target.customCaption ?? post.baseCaption,
      });

      if (result.status === "PUBLISHED") anyPublished = true;
      if (result.status === "SIMULATED_SENT") anySimulated = true;

      await prisma.postTarget.update({
        where: { id: target.id },
        data: {
          deliveryMode: result.deliveryMode,
          status: result.status,
          externalPostId: result.externalPostId,
          errorMessage: result.status === "FAILED" ? result.message : null,
          publishedAt: result.status !== "FAILED" ? now : null,
        },
      });
    }

    const finalStatus = anyPublished
      ? "PUBLISHED"
      : anySimulated
        ? "SIMULATED_PUBLISHED"
        : "FAILED";

    await prisma.contentPost.update({
      where: { id: post.id },
      data: {
        status: finalStatus,
        publishedAt: finalStatus === "FAILED" ? null : now,
      },
    });

    await prisma.notification.create({
      data: {
        workspaceId: post.workspaceId,
        title: "Scheduled Post Processed",
        body: `'${post.title}' was processed by the queue worker (${finalStatus}).`,
        category: "PUBLISHING",
      },
    });

    processedCount++;
  }

  return { processedCount };
}
