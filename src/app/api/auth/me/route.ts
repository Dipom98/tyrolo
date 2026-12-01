import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { getPlanSpec, getWorkspaceFollowerStats } from "@/lib/plans";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const followerStats = await getWorkspaceFollowerStats(auth.workspace.id);
  const planSpec = getPlanSpec(auth.workspace.plan);

  return NextResponse.json({
    authenticated: true,
    user: auth.user,
    workspace: auth.workspace,
    membershipRole: auth.membershipRole,
    planSpec,
    followerStats,
  });
}
