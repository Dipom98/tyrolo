export type SupportedPlatform =
  | "YOUTUBE"
  | "INSTAGRAM"
  | "TIKTOK"
  | "FACEBOOK"
  | "X"
  | "LINKEDIN";

export interface PlatformSpec {
  id: SupportedPlatform;
  name: string;
  color: string;
  maxTitleLength: number;
  maxCaptionLength: number;
  supportsVideo: boolean;
  supportsImage: boolean;
  supportsCommentDm: boolean;
  oauthScopes: string[];
  apiNotes: string;
}

export const PLATFORM_SPECS: Record<SupportedPlatform, PlatformSpec> = {
  YOUTUBE: {
    id: "YOUTUBE",
    name: "YouTube",
    color: "#EF4444",
    maxTitleLength: 100,
    maxCaptionLength: 5000,
    supportsVideo: true,
    supportsImage: false,
    supportsCommentDm: false,
    oauthScopes: ["youtube.upload", "youtube.readonly", "yt-analytics.readonly"],
    apiNotes: "Uses YouTube Data API v3 & Analytics API. Shorts & long-form supported.",
  },
  INSTAGRAM: {
    id: "INSTAGRAM",
    name: "Instagram",
    color: "#EC4899",
    maxTitleLength: 0,
    maxCaptionLength: 2200,
    supportsVideo: true,
    supportsImage: true,
    supportsCommentDm: true,
    oauthScopes: ["instagram_basic", "instagram_content_publish", "instagram_manage_comments", "instagram_manage_messages"],
    apiNotes: "Uses Instagram Graph API via Meta Business. Supports Reels & Comment-to-DM.",
  },
  TIKTOK: {
    id: "TIKTOK",
    name: "TikTok",
    color: "#20C7D9",
    maxTitleLength: 150,
    maxCaptionLength: 2200,
    supportsVideo: true,
    supportsImage: true,
    supportsCommentDm: false,
    oauthScopes: ["user.info.basic", "video.publish", "video.list"],
    apiNotes: "Uses TikTok Content Posting API v2. Direct post requires audited app approval.",
  },
  FACEBOOK: {
    id: "FACEBOOK",
    name: "Facebook",
    color: "#3B82F6",
    maxTitleLength: 255,
    maxCaptionLength: 63206,
    supportsVideo: true,
    supportsImage: true,
    supportsCommentDm: true,
    oauthScopes: ["pages_show_list", "pages_read_engagement", "pages_manage_posts"],
    apiNotes: "Uses Meta Graph API for Pages. Supports Reels, feed posts, and Messenger replies.",
  },
  X: {
    id: "X",
    name: "X (Twitter)",
    color: "#94A3B8",
    maxTitleLength: 0,
    maxCaptionLength: 280,
    supportsVideo: true,
    supportsImage: true,
    supportsCommentDm: true,
    oauthScopes: ["tweet.read", "tweet.write", "users.read", "offline.access"],
    apiNotes: "Uses X API v2 OAuth 2.0 PKCE. 280 char limit for standard accounts.",
  },
  LINKEDIN: {
    id: "LINKEDIN",
    name: "LinkedIn",
    color: "#0EA5E9",
    maxTitleLength: 200,
    maxCaptionLength: 3000,
    supportsVideo: true,
    supportsImage: true,
    supportsCommentDm: false,
    oauthScopes: ["w_member_social", "r_liteprofile"],
    apiNotes: "Uses LinkedIn Community Management & Share APIs.",
  },
};

export interface PublishAttemptResult {
  deliveryMode: "SIMULATED" | "OFFICIAL_API";
  status: "SIMULATED_SENT" | "PUBLISHED" | "FAILED";
  externalPostId: string | null;
  message: string;
}

export async function dispatchToPlatform(params: {
  platform: string;
  connectionMode: string;
  hasAccessToken: boolean;
  title?: string | null;
  caption?: string | null;
}): Promise<PublishAttemptResult> {
  // Honest external integration boundary:
  // Never fake an OFFICIAL_API publish when no OAuth access token is present.
  if (params.connectionMode === "OAUTH_CONNECTED" && params.hasAccessToken) {
    // Official API adapters plug in here when OAuth credentials are configured.
    return {
      deliveryMode: "OFFICIAL_API",
      status: "FAILED",
      externalPostId: null,
      message: `Live ${params.platform} OAuth endpoint requires configured app client credentials in Settings > API Configuration.`,
    };
  }

  return {
    deliveryMode: "SIMULATED",
    status: "SIMULATED_SENT",
    externalPostId: `sim_${params.platform.toLowerCase()}_${Date.now().toString(36)}`,
    message: `Simulated publish recorded for ${params.platform} (connect official OAuth 2.0 credentials for live delivery).`,
  };
}
