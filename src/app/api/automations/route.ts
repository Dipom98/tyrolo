import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkPlanQuota } from "@/lib/plans";

const createRuleSchema = z.object({
  name: z.string().min(2).max(100),
  platform: z.enum(["INSTAGRAM", "YOUTUBE", "TIKTOK", "FACEBOOK", "X"]),
  triggerType: z.enum(["COMMENT_KEYWORD", "DM_KEYWORD", "STORY_REPLY"]).default("COMMENT_KEYWORD"),
  keywords: z.array(z.string().min(1)).min(1),
  spellingVariations: z.array(z.string()).default([]),
  dmMessage: z.string().min(2).max(1000),
  publicReply: z.string().max(300).optional(),
  customLink: z.string().max(500).optional(),
});

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rules = await prisma.automationRule.findMany({
    where: { workspaceId: auth.workspace.id },
    include: {
      logs: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ rules });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.action === "SIMULATE_TRIGGER") {
    const rule = await prisma.automationRule.findFirst({
      where: { id: String(body.ruleId || ""), workspaceId: auth.workspace.id },
    });
    if (!rule) return NextResponse.json({ error: "Rule not found" }, { status: 404 });

    const commentText = String(body.commentText || "");
    const allTerms = [
      ...(JSON.parse(rule.keywords) as string[]),
      ...(JSON.parse(rule.spellingVariations) as string[]),
    ];
    const matched = allTerms.find((term) =>
      commentText.toLowerCase().includes(term.toLowerCase())
    );

    if (!matched) {
      return NextResponse.json({
        matched: false,
        message: "No keyword or spelling variation matched this test comment.",
      });
    }

    const log = await prisma.automationLog.create({
      data: {
        ruleId: rule.id,
        incomingText: commentText,
        matchedTerm: matched,
        recipient: String(body.handle || "@demo_viewer"),
        status: "SIMULATED_SENT",
      },
    });

    await prisma.automationRule.update({
      where: { id: rule.id },
      data: {
        triggersCount: { increment: 1 },
        conversionsCount: { increment: 1 },
      },
    });

    return NextResponse.json({ matched: true, log, dmPreview: `${rule.dmMessage} ${rule.customLink ?? ""}` });
  }

  const parsed = createRuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid automation rule payload" }, { status: 400 });
  }

  const quota = await checkPlanQuota(auth.workspace.id, auth.workspace.plan, "AUTOMATION");
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason, upgradeRequired: true, quota }, { status: 403 });
  }

  const rule = await prisma.automationRule.create({
    data: {
      workspaceId: auth.workspace.id,
      name: parsed.data.name,
      platform: parsed.data.platform,
      triggerType: parsed.data.triggerType,
      keywords: JSON.stringify(parsed.data.keywords),
      spellingVariations: JSON.stringify(parsed.data.spellingVariations),
      dmMessage: parsed.data.dmMessage,
      publicReply: parsed.data.publicReply || null,
      customLink: parsed.data.customLink || null,
      executionMode: "SIMULATED",
    },
    include: { logs: true },
  });

  return NextResponse.json({ rule }, { status: 201 });
}

export async function PATCH(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "Missing rule id" }, { status: 400 });

  await prisma.automationRule.updateMany({
    where: { id, workspaceId: auth.workspace.id },
    data: { isActive: Boolean(body.isActive) },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.automationRule.deleteMany({
    where: { id, workspaceId: auth.workspace.id },
  });
  return NextResponse.json({ ok: true });
}
