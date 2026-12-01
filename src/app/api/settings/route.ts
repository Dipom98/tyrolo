import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [members, apiConfigs] = await Promise.all([
    prisma.workspaceMember.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.apiConfig.findMany({
      where: { workspaceId: auth.workspace.id },
      select: {
        id: true,
        provider: true,
        isEnabled: true,
        mode: true,
        maskedKey: true,
        updatedAt: true,
      },
      orderBy: { provider: "asc" },
    }),
  ]);

  return NextResponse.json({
    user: auth.user,
    workspace: auth.workspace,
    members,
    apiConfigs,
  });
}

export async function PATCH(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.section === "PROFILE") {
    await prisma.user.update({
      where: { id: auth.user.id },
      data: { name: String(body.name || auth.user.name) },
    });
    await prisma.workspace.update({
      where: { id: auth.workspace.id },
      data: {
        name: String(body.workspaceName || auth.workspace.name),
        timezone: String(body.timezone || auth.workspace.timezone),
        nicheCategory: body.nicheCategory ? String(body.nicheCategory) : undefined,
        companyName: body.companyName !== undefined ? String(body.companyName) : undefined,
        websiteUrl: body.websiteUrl !== undefined ? String(body.websiteUrl) : undefined,
        bio: body.bio !== undefined ? String(body.bio) : undefined,
      },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.section === "PLAN") {
    const rawPlan = String(body.plan || "PRO").toUpperCase();
    const allowedPlans = ["FREE", "PRO", "PREMIUM", "STUDIO", "CUSTOM", "BRAND_FREE"];
    const plan = allowedPlans.includes(rawPlan)
      ? rawPlan === "STUDIO"
        ? "PREMIUM"
        : rawPlan
      : "PRO";
    await prisma.workspace.update({
      where: { id: auth.workspace.id },
      data: { plan },
    });
    return NextResponse.json({ ok: true, plan });
  }

  if (body.section === "API_CONFIG") {
    const provider = String(body.provider || "");
    const rawKey = String(body.apiKey || "").trim();
    const maskedKey = rawKey
      ? `${rawKey.slice(0, 4)}••••••••${rawKey.slice(-4)}`
      : null;

    await prisma.apiConfig.upsert({
      where: {
        workspaceId_provider: {
          workspaceId: auth.workspace.id,
          provider,
        },
      },
      create: {
        workspaceId: auth.workspace.id,
        provider,
        isEnabled: Boolean(body.isEnabled),
        mode: rawKey ? "LIVE" : "DEMO",
        maskedKey,
        encryptedKey: rawKey || null,
      },
      update: {
        isEnabled: Boolean(body.isEnabled),
        mode: rawKey ? "LIVE" : body.clearKey ? "DEMO" : undefined,
        ...(rawKey ? { maskedKey, encryptedKey: rawKey } : {}),
        ...(body.clearKey ? { maskedKey: null, encryptedKey: null, mode: "DEMO" } : {}),
      },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown settings section" }, { status: 400 });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (body.section === "INVITE_MEMBER") {
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || email.split("@")[0]);
    const role = String(body.role || "EDITOR");

    if (!email.includes("@")) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    const member = await prisma.workspaceMember.upsert({
      where: {
        workspaceId_email: {
          workspaceId: auth.workspace.id,
          email,
        },
      },
      create: {
        workspaceId: auth.workspace.id,
        email,
        name,
        role,
        status: "INVITED",
      },
      update: { role },
    });
    return NextResponse.json({ member }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
