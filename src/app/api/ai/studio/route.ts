import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateStudioOutput, getAiModeForWorkspace } from "@/lib/ai";
import { checkPlanQuota } from "@/lib/plans";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [modeInfo, generations, quota] = await Promise.all([
    getAiModeForWorkspace(auth.workspace.id),
    prisma.aiGeneration.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    checkPlanQuota(auth.workspace.id, auth.workspace.plan, "AI"),
  ]);

  return NextResponse.json({ modeInfo, generations, quota });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const quota = await checkPlanQuota(auth.workspace.id, auth.workspace.plan, "AI");
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason, upgradeRequired: true, quota }, { status: 403 });
  }

  const body = await req.json();
  const toolType = String(body.toolType || "SCRIPT").toUpperCase();
  const prompt = String(body.prompt || "").trim();

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  const result = await generateStudioOutput(auth.workspace.id, toolType, prompt);

  const generation = await prisma.aiGeneration.create({
    data: {
      workspaceId: auth.workspace.id,
      toolType,
      prompt,
      outputText: result.outputText,
      mode: result.mode,
    },
  });

  return NextResponse.json({ generation }, { status: 201 });
}
