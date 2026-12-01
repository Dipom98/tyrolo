import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateAssistantReply, getAiModeForWorkspace } from "@/lib/ai";
import { checkPlanQuota } from "@/lib/plans";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [modeInfo, conversations, quota] = await Promise.all([
    getAiModeForWorkspace(auth.workspace.id),
    prisma.aiConversation.findMany({
      where: { workspaceId: auth.workspace.id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
      orderBy: { updatedAt: "desc" },
    }),
    checkPlanQuota(auth.workspace.id, auth.workspace.plan, "AI"),
  ]);

  return NextResponse.json({ modeInfo, conversations, quota });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const quota = await checkPlanQuota(auth.workspace.id, auth.workspace.plan, "AI");
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason, upgradeRequired: true, quota }, { status: 403 });
  }

  const body = await req.json();
  const message = String(body.message || "").trim();
  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  let conversationId = body.conversationId ? String(body.conversationId) : null;
  if (!conversationId) {
    const convo = await prisma.aiConversation.create({
      data: {
        workspaceId: auth.workspace.id,
        title: message.slice(0, 48),
        mode: "DEMO",
      },
    });
    conversationId = convo.id;
  }

  const userMsg = await prisma.aiMessage.create({
    data: {
      conversationId,
      role: "USER",
      content: message,
      mode: "DEMO",
    },
  });

  const aiReply = await generateAssistantReply({
    workspaceId: auth.workspace.id,
    prompt: message,
  });

  const assistantMsg = await prisma.aiMessage.create({
    data: {
      conversationId,
      role: "ASSISTANT",
      content: aiReply.content,
      mode: aiReply.mode,
    },
  });

  await prisma.aiConversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json({
    conversationId,
    userMessage: userMsg,
    assistantMessage: assistantMsg,
  });
}
