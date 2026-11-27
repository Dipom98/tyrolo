import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateStudioOutput, getAiModeForWorkspace } from "@/lib/ai";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [modeInfo, generations] = await Promise.all([
    getAiModeForWorkspace(auth.workspace.id),
    prisma.aiGeneration.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  return NextResponse.json({ modeInfo, generations });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
