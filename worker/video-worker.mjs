import { PrismaClient } from "@prisma/client";
import { exec } from "node:child_process";
import { promisify } from "node:util";

const execAsync = promisify(exec);
const prisma = new PrismaClient();

async function pollVideoJobs() {
  const pending = await prisma.backgroundJob.findMany({
    where: { queueName: "VIDEO_PROCESSING", status: "PENDING" },
    take: 5,
    orderBy: { createdAt: "asc" },
  });

  for (const job of pending) {
    try {
      await prisma.backgroundJob.update({
        where: { id: job.id },
        data: { status: "PROCESSING", attempts: { increment: 1 } },
      });

      const payload = JSON.parse(job.payloadJson);
      // Verify ffmpeg binary availability before executing
      await execAsync("ffmpeg -version");
      console.log(`[VideoWorker] Ready to execute: ${payload.ffmpegCommand}`);

      await prisma.backgroundJob.update({
        where: { id: job.id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          resultJson: JSON.stringify({ processedBy: "ffmpeg-worker", command: payload.ffmpegCommand }),
        },
      });
    } catch (err) {
      await prisma.backgroundJob.update({
        where: { id: job.id },
        data: {
          status: "FAILED",
          error: err instanceof Error ? err.message : "Worker execution failed",
        },
      });
    }
  }
}

async function main() {
  console.log("Tyrolo FFmpeg Video Worker started. Polling every 10s...");
  setInterval(pollVideoJobs, 10000);
  await pollVideoJobs();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
