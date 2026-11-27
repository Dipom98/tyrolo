import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const TOKEN_ENDPOINTS: Record<
  string,
  { tokenUrl: string; clientIdEnv: string; clientSecretEnv: string }
> = {
  YOUTUBE: {
    tokenUrl: "https://oauth2.googleapis.com/token",
    clientIdEnv: "YOUTUBE_CLIENT_ID",
    clientSecretEnv: "YOUTUBE_CLIENT_SECRET",
  },
  INSTAGRAM: {
    tokenUrl: "https://graph.facebook.com/v19.0/oauth/access_token",
    clientIdEnv: "META_APP_ID",
    clientSecretEnv: "META_APP_SECRET",
  },
  FACEBOOK: {
    tokenUrl: "https://graph.facebook.com/v19.0/oauth/access_token",
    clientIdEnv: "META_APP_ID",
    clientSecretEnv: "META_APP_SECRET",
  },
  TIKTOK: {
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    clientIdEnv: "TIKTOK_CLIENT_KEY",
    clientSecretEnv: "TIKTOK_CLIENT_SECRET",
  },
  X: {
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    clientIdEnv: "X_CLIENT_ID",
    clientSecretEnv: "X_CLIENT_SECRET",
  },
  LINKEDIN: {
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    clientIdEnv: "LINKEDIN_CLIENT_ID",
    clientSecretEnv: "LINKEDIN_CLIENT_SECRET",
  },
};

export async function GET(
  req: Request,
  context: { params: Promise<{ platform: string }> }
) {
  const url = new URL(req.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const { platform: rawPlatform } = await context.params;
  const platform = rawPlatform.toUpperCase();

  if (!code || !state) {
    return NextResponse.redirect(`${origin}/accounts?oauth_notice=cancelled`);
  }

  try {
    const secret = new TextEncoder().encode(
      process.env.AUTH_SECRET || "tyrolo-dev-session-secret-change-in-production-2026"
    );
    const { payload } = await jwtVerify(state, secret);
    const workspaceId = String(payload.workspaceId);

    const cfg = TOKEN_ENDPOINTS[platform];
    const clientId = cfg ? process.env[cfg.clientIdEnv] : undefined;
    const clientSecret = cfg ? process.env[cfg.clientSecretEnv] : undefined;

    if (!cfg || !clientId || !clientSecret) {
      return NextResponse.redirect(
        `${origin}/accounts?oauth_notice=missing_credentials&platform=${platform}`
      );
    }

    const redirectUri = `${origin}/api/oauth/${platform.toLowerCase()}/callback`;
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret,
    });

    const tokenRes = await fetch(cfg.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${origin}/accounts?oauth_notice=token_exchange_failed`);
    }

    const tokens = await tokenRes.json();
    const expiresAt = tokens.expires_in
      ? new Date(Date.now() + Number(tokens.expires_in) * 1000)
      : null;

    await prisma.socialAccount.create({
      data: {
        workspaceId,
        platform,
        handle: `@${platform.toLowerCase()}_oauth`,
        displayName: `${platform} Connected`,
        connectionMode: "OAUTH_CONNECTED",
        status: "CONNECTED",
        accessToken: tokens.access_token || null,
        refreshToken: tokens.refresh_token || null,
        tokenExpiresAt: expiresAt,
        lastSyncedAt: new Date(),
      },
    });

    return NextResponse.redirect(
      `${origin}/accounts?oauth_connected=${platform}`
    );
  } catch {
    return NextResponse.redirect(`${origin}/accounts?oauth_notice=invalid_state`);
  }
}
