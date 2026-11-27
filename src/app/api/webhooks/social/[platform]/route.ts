import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Webhook verification for Meta (Instagram/Facebook)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token && token === process.env.WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

// Incoming comment/DM event processor for Comment-to-DM automation rules
export async function POST(
  req: Request,
  context: { params: Promise<{ platform: string }> }
) {
  const { platform: rawPlatform } = await context.params;
  const platform = rawPlatform.toUpperCase();
  const body = await req.json().catch(() => ({}));

  const commentText = String(body.text || body.comment || "").trim();
  const senderHandle = String(body.sender || body.from || "@unknown");
  const workspaceId = body.workspaceId ? String(body.workspaceId) : null;

  if (!commentText) {
    return NextResponse.json({ ok: true, matched: 0 });
  }

  const rules = await prisma.automationRule.findMany({
    where: {
      platform,
      isActive: true,
      ...(workspaceId ? { workspaceId } : {}),
    },
  });

  let matchedCount = 0;

  for (const rule of rules) {
    const terms = [
      ...(JSON.parse(rule.keywords) as string[]),
      ...(JSON.parse(rule.spellingVariations) as string[]),
    ];
    const matched = terms.find((t) =>
      commentText.toLowerCase().includes(t.toLowerCase())
    );
    if (!matched) continue;

    await prisma.automationLog.create({
      data: {
        ruleId: rule.id,
        incomingText: commentText,
        matchedTerm: matched,
        recipient: senderHandle,
        status: rule.executionMode === "OFFICIAL_WEBHOOK" ? "OFFICIAL_SENT" : "SIMULATED_SENT",
      },
    });

    await prisma.automationRule.update({
      where: { id: rule.id },
      data: {
        triggersCount: { increment: 1 },
        conversionsCount: { increment: 1 },
      },
    });

    matchedCount++;
  }

  return NextResponse.json({ ok: true, matched: matchedCount });
}
