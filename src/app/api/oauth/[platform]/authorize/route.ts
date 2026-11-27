import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { getCurrentAuth } from "@/lib/auth";

const OAUTH_ENDPOINTS: Record<
  string,
  { authUrl: string; clientIdEnv: string; scope: string }
> = {
  YOUTUBE: {
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    clientIdEnv: "YOUTUBE_CLIENT_ID",
    scope: "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly",
  },
  INSTAGRAM: {
    authUrl: "https://www.facebook.com/v19.0/dialog/oauth",
    clientIdEnv: "META_APP_ID",
    scope: "instagram_basic,instagram_content_publish,instagram_manage_comments",
  },
  FACEBOOK: {
    authUrl: "https://www.facebook.com/v19.0/dialog/oauth",
    clientIdEnv: "META_APP_ID",
    scope: "pages_show_list,pages_read_engagement,pages_manage_posts",
  },
  TIKTOK: {
    authUrl: "https://www.tiktok.com/v2/auth/authorize/",
    clientIdEnv: "TIKTOK_CLIENT_KEY",
    scope: "user.info.basic,video.publish,video.list",
  },
  X: {
    authUrl: "https://twitter.com/i/oauth2/authorize",
    clientIdEnv: "X_CLIENT_ID",
    scope: "tweet.read tweet.write users.read offline.access",
  },
  LINKEDIN: {
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    clientIdEnv: "LINKEDIN_CLIENT_ID",
    scope: "w_member_social r_liteprofile",
  },
};

export async function GET(
  req: Request,
  context: { params: Promise<{ platform: string }> }
) {
  const auth = await getCurrentAuth();
  const origin = new URL(req.url).origin;

  if (!auth) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const { platform: rawPlatform } = await context.params;
  const platform = rawPlatform.toUpperCase();
  const cfg = OAUTH_ENDPOINTS[platform];

  if (!cfg) {
    return NextResponse.redirect(`${origin}/accounts?oauth_notice=unsupported_platform`);
  }

  const clientId = process.env[cfg.clientIdEnv];
  if (!clientId) {
    return NextResponse.redirect(
      `${origin}/accounts?oauth_notice=missing_credentials&platform=${platform}`
    );
  }

  const secret = new TextEncoder().encode(
    process.env.AUTH_SECRET || "tyrolo-dev-session-secret-change-in-production-2026"
  );
  const state = await new SignJWT({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    platform,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("10m")
    .sign(secret);

  const redirectUri = `${origin}/api/oauth/${platform.toLowerCase()}/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: cfg.scope,
    state,
  });

  if (platform === "YOUTUBE") {
    params.set("access_type", "offline");
    params.set("prompt", "consent");
  }

  return NextResponse.redirect(`${cfg.authUrl}?${params.toString()}`);
}
