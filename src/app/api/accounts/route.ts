import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLATFORM_SPECS, type SupportedPlatform } from "@/lib/integrations/social";
import { checkPlanQuota } from "@/lib/plans";

const createSchema = z.object({
  platform: z.enum(["YOUTUBE", "INSTAGRAM", "TIKTOK", "FACEBOOK", "X", "LINKEDIN"]),
  handle: z.string().min(2).max(80),
  displayName: z.string().min(2).max(80),
  followersCount: z.number().int().min(0).optional(),
  connectionMode: z.enum(["SIMULATED", "OAUTH_CONNECTED"]).optional(),
});

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const accounts = await prisma.socialAccount.findMany({
    where: { workspaceId: auth.workspace.id },
    select: {
      id: true,
      platform: true,
      handle: true,
      displayName: true,
      connectionMode: true,
      status: true,
      followersCount: true,
      scopes: true,
      lastSyncedAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ accounts, specs: PLATFORM_SPECS });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const quota = await checkPlanQuota(auth.workspace.id, auth.workspace.plan, "ACCOUNT");
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason, upgradeRequired: true, quota }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid social account payload" }, { status: 400 });
  }

  const spec = PLATFORM_SPECS[parsed.data.platform as SupportedPlatform];
  const account = await prisma.socialAccount.create({
    data: {
      workspaceId: auth.workspace.id,
      platform: parsed.data.platform,
      handle: parsed.data.handle,
      displayName: parsed.data.displayName,
      followersCount: parsed.data.followersCount ?? 0,
      connectionMode: parsed.data.connectionMode ?? "SIMULATED",
      status: "CONNECTED",
      scopes: JSON.stringify(spec.oauthScopes),
      lastSyncedAt: new Date(),
    },
    select: {
      id: true,
      platform: true,
      handle: true,
      displayName: true,
      connectionMode: true,
      status: true,
      followersCount: true,
      scopes: true,
      lastSyncedAt: true,
    },
  });

  return NextResponse.json({ account }, { status: 201 });
}

export async function PATCH(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "Account ID required" }, { status: 400 });

  const updated = await prisma.socialAccount.updateMany({
    where: { id, workspaceId: auth.workspace.id },
    data: {
      status: body.status ?? undefined,
      lastSyncedAt: body.sync ? new Date() : undefined,
    },
  });

  if (updated.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.socialAccount.deleteMany({
    where: { id, workspaceId: auth.workspace.id },
  });
  return NextResponse.json({ ok: true });
}
