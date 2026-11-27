import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { processDueScheduledPosts } from "@/lib/queue";

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  // Allow Vercel Cron / external scheduler with CRON_SECRET
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    const result = await processDueScheduledPosts();
    return NextResponse.json({ ok: true, mode: "cron", ...result });
  }

  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const jobs = await prisma.backgroundJob.findMany({
    where: { workspaceId: auth.workspace.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ jobs });
}

export async function POST() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await processDueScheduledPosts(auth.workspace.id);
  return NextResponse.json({ ok: true, ...result });
}
