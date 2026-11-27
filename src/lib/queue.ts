import { prisma } from "./prisma";

export type QueueName = "PUBLISHING" | "VIDEO_PROCESSING" | "ANALYTICS_SYNC" | "AUTOMATION";

export async function enqueueJob(params: {
  workspaceId: string;
  queueName: QueueName;
  payload: Record<string, unknown>;
  runAt?: Date;
}) {
  // Redis/BullMQ integration point: when REDIS_URL is configured, dispatch to BullMQ.
  // Otherwise, persist in PostgreSQL/SQLite BackgroundJob queue for reliable execution.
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
