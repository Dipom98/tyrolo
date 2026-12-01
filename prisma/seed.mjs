import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({
    where: { email: "alex@tyrolo.io" },
    include: { memberships: { include: { workspace: true } } },
  });

  if (existing) {
    console.log("Seed data already exists for alex@tyrolo.io — ensuring marketplace & community seed...");
    const existingWs = existing.memberships[0]?.workspace;
    if (existingWs) {
      await seedMarketplaceAndCommunity(existingWs);
    }
    return;
  }

  const passwordHash = await bcrypt.hash("TyroloDemo2026!", 10);

  const user = await prisma.user.create({
    data: {
      email: "alex@tyrolo.io",
      name: "Alex Rivera",
      passwordHash,
      role: "CREATOR",
    },
  });

  const workspace = await prisma.workspace.create({
    data: {
      name: "Alex Rivera Studio",
      slug: "alex-rivera",
      plan: "PRO",
      subscriptionStatus: "ACTIVE",
      timezone: "America/New_York",
    },
  });

  await prisma.workspaceMember.createMany({
    data: [
      {
        workspaceId: workspace.id,
        userId: user.id,
        email: user.email,
        name: user.name,
        role: "OWNER",
        status: "ACTIVE",
      },
      {
        workspaceId: workspace.id,
        email: "maya@tyrolo.io",
        name: "Maya Chen",
        role: "EDITOR",
        status: "ACTIVE",
      },
      {
        workspaceId: workspace.id,
        email: "jordan@tyrolo.io",
        name: "Jordan Lee",
        role: "ANALYST",
        status: "INVITED",
      },
    ],
  });

  const accounts = await Promise.all([
    prisma.socialAccount.create({
      data: {
        workspaceId: workspace.id,
        platform: "YOUTUBE",
        handle: "@alexriveratech",
        displayName: "Alex Rivera Tech",
        connectionMode: "SIMULATED",
        status: "CONNECTED",
        followersCount: 148200,
        scopes: JSON.stringify(["youtube.upload", "youtube.readonly", "yt-analytics.readonly"]),
        lastSyncedAt: new Date(),
      },
    }),
    prisma.socialAccount.create({
      data: {
        workspaceId: workspace.id,
        platform: "INSTAGRAM",
        handle: "@alexrivera.co",
        displayName: "Alex Rivera",
        connectionMode: "SIMULATED",
        status: "CONNECTED",
        followersCount: 92400,
        scopes: JSON.stringify(["instagram_basic", "instagram_content_publish", "instagram_manage_comments"]),
        lastSyncedAt: new Date(),
      },
    }),
    prisma.socialAccount.create({
      data: {
        workspaceId: workspace.id,
        platform: "TIKTOK",
        handle: "@alexrivera",
        displayName: "Alex Rivera",
        connectionMode: "SIMULATED",
        status: "CONNECTED",
        followersCount: 215800,
        scopes: JSON.stringify(["user.info.basic", "video.publish"]),
        lastSyncedAt: new Date(),
      },
    }),
    prisma.socialAccount.create({
      data: {
        workspaceId: workspace.id,
        platform: "X",
        handle: "@alexrivera_io",
        displayName: "Alex Rivera",
        connectionMode: "SIMULATED",
        status: "CONNECTED",
        followersCount: 41300,
        scopes: JSON.stringify(["tweet.read", "tweet.write"]),
        lastSyncedAt: new Date(),
      },
    }),
    prisma.socialAccount.create({
      data: {
        workspaceId: workspace.id,
        platform: "LINKEDIN",
        handle: "in/alexrivera",
        displayName: "Alex Rivera",
        connectionMode: "SIMULATED",
        status: "CONNECTED",
        followersCount: 28900,
        scopes: JSON.stringify(["w_member_social"]),
        lastSyncedAt: new Date(),
      },
    }),
  ]);

  const [folderReels, folderThumbnails, folderRaw] = await Promise.all([
    prisma.contentFolder.create({
      data: { workspaceId: workspace.id, name: "Short-Form Reels", color: "#7657FF" },
    }),
    prisma.contentFolder.create({
      data: { workspaceId: workspace.id, name: "Thumbnails & Stills", color: "#20C7D9" },
    }),
    prisma.contentFolder.create({
      data: { workspaceId: workspace.id, name: "Raw Studio Footage", color: "#F59E0B" },
    }),
  ]);

  const asset1 = await prisma.mediaAsset.create({
    data: {
      workspaceId: workspace.id,
      folderId: folderReels.id,
      title: "Creator OS 2026 Walkthrough",
      fileName: "creator-os-walkthrough.mp4",
      storageKey: "demo/creator-os-walkthrough.mp4",
      publicUrl: "/api/media/demo/video-1",
      mimeType: "video/mp4",
      mediaType: "VIDEO",
      sizeBytes: 42850120,
      durationSec: 58,
      width: 1080,
      height: 1920,
      tags: JSON.stringify(["workflow", "productivity", "saas"]),
      metadataJson: JSON.stringify({ codec: "h264", fps: 60, demoAsset: true }),
    },
  });

  const asset2 = await prisma.mediaAsset.create({
    data: {
      workspaceId: workspace.id,
      folderId: folderThumbnails.id,
      title: "Q4 Desk Setup Hero Shot",
      fileName: "desk-setup-hero.png",
      storageKey: "demo/desk-setup-hero.png",
      publicUrl: "/api/media/demo/image-1",
      mimeType: "image/png",
      mediaType: "IMAGE",
      sizeBytes: 3420100,
      width: 1920,
      height: 1080,
      tags: JSON.stringify(["desk", "gear", "thumbnail"]),
      metadataJson: JSON.stringify({ colorSpace: "sRGB", demoAsset: true }),
    },
  });

  await prisma.mediaAsset.create({
    data: {
      workspaceId: workspace.id,
      folderId: folderRaw.id,
      title: "Podcast Ep 42 Master Cut",
      fileName: "podcast-ep42-master.mp4",
      storageKey: "demo/podcast-ep42-master.mp4",
      publicUrl: "/api/media/demo/video-2",
      mimeType: "video/mp4",
      mediaType: "VIDEO",
      sizeBytes: 184200000,
      durationSec: 1840,
      width: 3840,
      height: 2160,
      tags: JSON.stringify(["podcast", "4k", "interview"]),
      metadataJson: JSON.stringify({ codec: "h264", fps: 30, demoAsset: true }),
    },
  });

  const post1 = await prisma.contentPost.create({
    data: {
      workspaceId: workspace.id,
      mediaAssetId: asset1.id,
      title: "How I Replaced 6 Creator Tools With One OS",
      baseCaption: "Stop juggling 6 tabs to publish 1 video. Comment 'OS' and I'll send you my exact workflow.",
      status: "SIMULATED_PUBLISHED",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
    },
  });

  await prisma.postTarget.createMany({
    data: [
      {
        postId: post1.id,
        socialAccountId: accounts[0].id,
        platform: "YOUTUBE",
        customTitle: "I Replaced 6 Creator Tools With One OS (2026 Workflow)",
        customCaption: "Full breakdown of my publishing, analytics, and automation stack.",
        tags: JSON.stringify(["creator", "workflow", "shorts"]),
        deliveryMode: "SIMULATED",
        status: "SIMULATED_SENT",
        externalPostId: "sim_yt_demo_01",
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
      },
      {
        postId: post1.id,
        socialAccountId: accounts[1].id,
        platform: "INSTAGRAM",
        customCaption: "Create once. Grow everywhere. Comment 'OS' for the template 👇",
        tags: JSON.stringify(["creatortools", "reels"]),
        deliveryMode: "SIMULATED",
        status: "SIMULATED_SENT",
        externalPostId: "sim_ig_demo_01",
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
      },
    ],
  });

  const post2 = await prisma.contentPost.create({
    data: {
      workspaceId: workspace.id,
      mediaAssetId: asset2.id,
      title: "Minimalist 2026 Studio Desk Tour",
      baseCaption: "Every cable, light, and mic in my 2026 creator setup.",
      status: "SCHEDULED",
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  await prisma.postTarget.create({
    data: {
      postId: post2.id,
      socialAccountId: accounts[3].id,
      platform: "X",
      customCaption: "My 2026 studio desk setup — zero clutter, maximum output. Full gear list inside:",
      deliveryMode: "SIMULATED",
      status: "SCHEDULED",
    },
  });

  // 14 days of analytics across YouTube, Instagram, TikTok
  const analyticsData = [];
  const platforms = [
    { acc: accounts[0], name: "YOUTUBE", baseViews: 18000, followers: 148200 },
    { acc: accounts[1], name: "INSTAGRAM", baseViews: 14000, followers: 92400 },
    { acc: accounts[2], name: "TIKTOK", baseViews: 26000, followers: 215800 },
  ];

  for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - dayOffset);

    for (const p of platforms) {
      const wave = 1 + Math.sin(dayOffset * 0.6) * 0.22 + (13 - dayOffset) * 0.025;
      const views = Math.round(p.baseViews * wave);
      const likes = Math.round(views * 0.068);
      const comments = Math.round(views * 0.008);
      const shares = Math.round(views * 0.012);
      analyticsData.push({
        workspaceId: workspace.id,
        socialAccountId: p.acc.id,
        platform: p.name,
        date,
        views,
        likes,
        comments,
        shares,
        followers: p.followers - dayOffset * 180,
        engagementRate: Number((((likes + comments + shares) / views) * 100).toFixed(2)),
        watchTimeMins: Math.round(views * 0.42),
      });
    }
  }
  await prisma.analyticsSnapshot.createMany({ data: analyticsData });

  const rule1 = await prisma.automationRule.create({
    data: {
      workspaceId: workspace.id,
      name: "Creator OS Template Funnel",
      platform: "INSTAGRAM",
      triggerType: "COMMENT_KEYWORD",
      keywords: JSON.stringify(["OS", "TEMPLATE", "WORKFLOW"]),
      spellingVariations: JSON.stringify(["os", "templet", "workflw", "link"]),
      dmMessage: "Hey! Here is the Creator OS workflow template you asked for:",
      publicReply: "Just sent it to your DMs! 🚀",
      customLink: "https://tyrolo.io/c/alex-rivera",
      isActive: true,
      executionMode: "SIMULATED",
      triggersCount: 342,
      conversionsCount: 118,
    },
  });

  await prisma.automationRule.create({
    data: {
      workspaceId: workspace.id,
      name: "LUT Pack Promo Reply",
      platform: "TIKTOK",
      triggerType: "COMMENT_KEYWORD",
      keywords: JSON.stringify(["LUT", "PRESET", "COLOR"]),
      spellingVariations: JSON.stringify(["luts", "presets", "colour"]),
      dmMessage: "Thanks for commenting! Grab the 2026 Cinema LUT Pack here:",
      publicReply: "Check your messages ✨",
      customLink: "https://tyrolo.io/c/alex-rivera",
      isActive: true,
      executionMode: "SIMULATED",
      triggersCount: 189,
      conversionsCount: 64,
    },
  });

  await prisma.automationLog.createMany({
    data: [
      {
        ruleId: rule1.id,
        incomingText: "Need this template please!",
        matchedTerm: "TEMPLATE",
        recipient: "@sam_creates",
        status: "SIMULATED_SENT",
      },
      {
        ruleId: rule1.id,
        incomingText: "Drop the templet 🙌",
        matchedTerm: "templet",
        recipient: "@elena.films",
        status: "SIMULATED_SENT",
      },
    ],
  });

  const creatorPage = await prisma.creatorPage.create({
    data: {
      workspaceId: workspace.id,
      slug: "alex-rivera",
      displayName: "Alex Rivera",
      headline: "Tech Creator, Filmmaker & Systems Architect",
      bio: "Sharing weekly workflows, camera gear breakdowns, and digital tools to help creators scale without burnout.",
      accentColor: "#7657FF",
      isPublished: true,
      viewsCount: 12480,
    },
  });

  await prisma.creatorPageLink.createMany({
    data: [
      {
        creatorPageId: creatorPage.id,
        title: "Creator OS Notion & Workflow Kit",
        url: "#product-kit",
        category: "PRODUCT",
        badge: "Best Seller",
        clicksCount: 1840,
        sortOrder: 1,
      },
      {
        creatorPageId: creatorPage.id,
        title: "2026 Cinema LUTs & Color Pack",
        url: "#product-luts",
        category: "PRODUCT",
        badge: "New",
        clicksCount: 920,
        sortOrder: 2,
      },
      {
        creatorPageId: creatorPage.id,
        title: "My Main Studio Camera (Affiliate)",
        url: "https://example.com/camera-gear",
        category: "AFFILIATE",
        badge: "Gear",
        clicksCount: 615,
        sortOrder: 3,
      },
      {
        creatorPageId: creatorPage.id,
        title: "Subscribe on YouTube",
        url: "https://youtube.com/@alexriveratech",
        category: "SOCIAL",
        clicksCount: 2310,
        sortOrder: 4,
      },
    ],
  });

  await prisma.digitalProduct.createMany({
    data: [
      {
        workspaceId: workspace.id,
        title: "Creator OS Workflow Kit",
        description: "Complete content calendar, sponsorship CRM, and automation playbook.",
        priceCents: 4900,
        productType: "DIGITAL_DOWNLOAD",
        salesCount: 184,
        isPublished: true,
      },
      {
        workspaceId: workspace.id,
        title: "2026 Cinema LUT Pack",
        description: "24 custom Rec.709 & Log color grading presets for creators.",
        priceCents: 3500,
        productType: "PRESET",
        salesCount: 112,
        isPublished: true,
      },
      {
        workspaceId: workspace.id,
        title: "Creator Inner Circle",
        description: "Monthly live teardowns, channel audits, and private community.",
        priceCents: 1900,
        productType: "SUBSCRIPTION",
        salesCount: 96,
        isPublished: true,
      },
    ],
  });

  await prisma.sponsorship.createMany({
    data: [
      {
        workspaceId: workspace.id,
        brandName: "Keychron",
        campaignName: "Q1 Pro Creator Launch",
        amountCents: 450000,
        status: "PAID",
        deliverables: "1x YouTube Dedicated Integration + 2x IG Stories",
        dueDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
      },
      {
        workspaceId: workspace.id,
        brandName: "Linear",
        campaignName: "Product Teams & Creators",
        amountCents: 600000,
        status: "IN_PROGRESS",
        deliverables: "1x YouTube Deep Dive + X Thread",
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10),
      },
      {
        workspaceId: workspace.id,
        brandName: "Elgato",
        campaignName: "Stream Deck Studio",
        amountCents: 320000,
        status: "NEGOTIATING",
        deliverables: "1x TikTok + 1x IG Reel",
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21),
      },
    ],
  });

  await prisma.revenueTransaction.createMany({
    data: [
      {
        workspaceId: workspace.id,
        source: "SPONSORSHIP",
        description: "Keychron Q1 Pro Integration",
        amountCents: 450000,
      },
      {
        workspaceId: workspace.id,
        source: "PRODUCT_SALE",
        description: "Creator OS Workflow Kit (x14)",
        amountCents: 68600,
      },
      {
        workspaceId: workspace.id,
        source: "SUBSCRIPTION",
        description: "Creator Inner Circle Monthly Recurring",
        amountCents: 182400,
      },
      {
        workspaceId: workspace.id,
        source: "AFFILIATE",
        description: "Camera & Lighting Partner Payout",
        amountCents: 74200,
      },
    ],
  });

  const convo = await prisma.aiConversation.create({
    data: {
      workspaceId: workspace.id,
      title: "Q4 Growth & Monetisation Strategy",
      mode: "DEMO",
    },
  });

  await prisma.aiMessage.createMany({
    data: [
      {
        conversationId: convo.id,
        role: "USER",
        content: "Analyse my current channel performance and suggest what to focus on this week.",
        mode: "DEMO",
      },
      {
        conversationId: convo.id,
        role: "ASSISTANT",
        content:
          "Based on your workspace data (**Demo Mode**): TikTok and YouTube Shorts are driving your highest reach velocity. Pair your next 9:16 workflow clip with the **Creator OS Template Funnel** Comment-to-DM rule to convert viewers into digital product buyers.",
        mode: "DEMO",
      },
    ],
  });

  await prisma.aiGeneration.create({
    data: {
      workspaceId: workspace.id,
      toolType: "SCRIPT",
      prompt: "60-second hook about replacing 6 creator tools with Tyrolo",
      outputText:
        "[DEMO SCRIPT]\n00:00 - HOOK: \"Most creators spend 12 hours a week re-uploading the same video...\"\n00:15 - DEMO: Show Content Library -> Video Studio -> Multi-platform Publish.",
      mode: "DEMO",
    },
  });

  await prisma.videoProject.create({
    data: {
      workspaceId: workspace.id,
      sourceAssetId: asset1.id,
      title: "Creator OS Vertical Cut (9:16)",
      aspectRatio: "9:16",
      trimStartSec: 2,
      trimEndSec: 45,
      subtitlesJson: JSON.stringify([
        { start: 0, end: 4, text: "Stop juggling 6 different creator tools." },
        { start: 4, end: 9, text: "Here is how I publish everywhere in 5 minutes." },
      ]),
      status: "SIMULATED_READY",
      ffmpegCommand:
        'ffmpeg -ss 2 -t 43 -i "creator-os-walkthrough.mp4" -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,subtitles=captions.srt" -c:v libx264 -preset fast -c:a aac "export_9x16.mp4"',
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        workspaceId: workspace.id,
        title: "Simulated Publish Recorded",
        body: "Post 'How I Replaced 6 Creator Tools With One OS' recorded in simulation mode for YouTube and Instagram.",
        category: "PUBLISHING",
      },
      {
        workspaceId: workspace.id,
        title: "Automation Milestone",
        body: "Creator OS Template Funnel crossed 340 simulated keyword triggers.",
        category: "AUTOMATION",
      },
      {
        workspaceId: workspace.id,
        title: "Sponsorship Paid",
        body: "Keychron Q1 Pro Creator Launch ($4,500) marked as PAID.",
        category: "MONETISATION",
      },
    ],
  });

  const providers = [
    "OPENAI",
    "ANTHROPIC",
    "GEMINI",
    "YOUTUBE_OAUTH",
    "META_OAUTH",
    "TIKTOK_OAUTH",
    "X_OAUTH",
    "STRIPE",
    "S3",
  ];
  await prisma.apiConfig.createMany({
    data: providers.map((provider) => ({
      workspaceId: workspace.id,
      provider,
      isEnabled: false,
      mode: "DEMO",
    })),
  });

  await seedMarketplaceAndCommunity(workspace);

  console.log("Tyrolo seed complete! Demo creator: alex@tyrolo.io / TyroloDemo2026! | Demo brand: brand@luminalabs.io / TyroloBrand2026!");
}

async function seedMarketplaceAndCommunity(creatorWorkspace) {
  let brandUser = await prisma.user.findUnique({ where: { email: "brand@luminalabs.io" } });
  let brandWorkspace;

  if (!brandUser) {
    const brandHash = await bcrypt.hash("TyroloBrand2026!", 10);
    brandUser = await prisma.user.create({
      data: {
        email: "brand@luminalabs.io",
        name: "Sarah Jenkins (Lumina Labs)",
        passwordHash: brandHash,
        role: "BRAND",
      },
    });
    brandWorkspace = await prisma.workspace.create({
      data: {
        name: "Lumina Labs",
        slug: "lumina-labs",
        accountType: "BRAND",
        companyName: "Lumina Labs Inc.",
        nicheCategory: "Tech & SaaS",
        websiteUrl: "https://luminalabs.io",
        bio: "Next-gen creator hardware & studio lighting.",
        plan: "BRAND_FREE",
      },
    });
    await prisma.workspaceMember.create({
      data: {
        workspaceId: brandWorkspace.id,
        userId: brandUser.id,
        email: brandUser.email,
        name: brandUser.name,
        role: "OWNER",
        status: "ACTIVE",
      },
    });
  } else {
    const m = await prisma.workspaceMember.findFirst({
      where: { userId: brandUser.id },
      include: { workspace: true },
    });
    brandWorkspace = m?.workspace;
  }

  if (!brandWorkspace) return;

  const dealCount = await prisma.brandDeal.count();
  if (dealCount === 0) {
    await prisma.brandDeal.create({
      data: {
        brandWorkspaceId: brandWorkspace.id,
        title: "Lumina KeyLight Pro Launch Integration",
        description:
          "Looking for tech and studio setup creators to showcase the new Lumina KeyLight Pro in a 60-second YouTube integration or Reel.",
        category: "Tech & SaaS",
        platform: "YOUTUBE",
        budgetCents: 350000,
        minFollowers: 25000,
        deliverables: "1x 60s dedicated segment + pinned link",
        status: "OPEN",
      },
    });

    await prisma.brandDeal.create({
      data: {
        brandWorkspaceId: brandWorkspace.id,
        title: "Creator Desk Makeover Series (TikTok & IG)",
        description:
          "Seeking lifestyle and productivity creators for short-form desk transformation videos featuring Lumina accessories.",
        category: "Lifestyle",
        platform: "INSTAGRAM",
        budgetCents: 180000,
        minFollowers: 10000,
        deliverables: "2x Reels/TikToks with product tag",
        status: "OPEN",
      },
    });

    const directDeal = await prisma.brandDeal.create({
      data: {
        brandWorkspaceId: brandWorkspace.id,
        title: "Exclusive Direct Offer: Lumina Studio Desk Tour",
        description:
          "We loved your recent creator OS workflow video and want to invite you directly for our Q4 flagship desk campaign.",
        category: "Tech & SaaS",
        platform: "YOUTUBE",
        budgetCents: 420000,
        minFollowers: 100000,
        deliverables: "1x Dedicated YouTube Video + 2x Shorts",
        status: "OPEN",
        isDirectOffer: true,
        targetCreatorWorkspaceId: creatorWorkspace.id,
      },
    });

    await prisma.brandDealApplication.create({
      data: {
        dealId: directDeal.id,
        creatorWorkspaceId: creatorWorkspace.id,
        initiatedBy: "BRAND",
        pitch: "Hi Alex! Your audience in Tech & SaaS (500K+ reach) is a great fit for our Q4 launch.",
        proposedAmountCents: 420000,
        status: "PENDING",
      },
    });
  }

  const clipCount = await prisma.clippingCampaign.count();
  if (clipCount === 0) {
    await prisma.clippingCampaign.create({
      data: {
        ownerWorkspaceId: brandWorkspace.id,
        title: "Lumina Podcast Highlight Clips ($2 / 1K Views)",
        description:
          "Clip the best 30-45 second lighting & studio tips from our Creator Founders podcast. Auto-captions required.",
        sourceVideoUrl: "https://youtube.com/watch?v=lumina-founders-ep12",
        category: "Tech & SaaS",
        allowedPlatforms: JSON.stringify(["TIKTOK", "YOUTUBE", "INSTAGRAM"]),
        minFollowers: 1000,
        totalBudgetCents: 500000,
        payoutPer1kViewsCents: 200,
        flatPerClipCents: 2500,
        guidelines: "Include dynamic captions, 9:16 vertical crop, and tag @luminalabs.",
        status: "ACTIVE",
      },
    });

    await prisma.clippingCampaign.create({
      data: {
        ownerWorkspaceId: creatorWorkspace.id,
        title: "Alex Rivera Tech Shorts Clipping Bounty",
        description:
          "Repurpose my 45-minute Creator OS Deep Dive into punchy 9:16 workflow hooks. Great for rising clippers!",
        sourceVideoUrl: "https://youtube.com/watch?v=alex-creator-os-deepdive",
        category: "Tech & SaaS",
        allowedPlatforms: JSON.stringify(["TIKTOK", "YOUTUBE"]),
        minFollowers: 0,
        totalBudgetCents: 150000,
        payoutPer1kViewsCents: 150,
        flatPerClipCents: 1500,
        guidelines: "Focus on the first 3 seconds hook. No watermarks.",
        status: "ACTIVE",
      },
    });
  }

  const postCount = await prisma.communityPost.count();
  if (postCount === 0) {
    const p1 = await prisma.communityPost.create({
      data: {
        workspaceId: creatorWorkspace.id,
        authorName: "Alex Rivera",
        category: "Tech & SaaS",
        followerTier: "500K+",
        postType: "IDEA",
        title: "What 3-second hooks are working best for SaaS reviews right now?",
        body: "We tested 12 different openings this month. Starting with the problem cost ('You are wasting $180/mo on 6 tools') outperformed gear B-roll by 3.2x.",
        likesCount: 14,
      },
    });

    await prisma.communityReply.create({
      data: {
        postId: p1.id,
        workspaceId: creatorWorkspace.id,
        authorName: "Alex Rivera",
        authorTier: "500K+",
        body: "Happy to swap thumbnail feedback with other Tech & SaaS creators in this tier!",
      },
    });

    await prisma.communityPost.create({
      data: {
        workspaceId: creatorWorkspace.id,
        authorName: "Alex Rivera",
        category: "Tech & SaaS",
        followerTier: "10K-100K",
        postType: "COLLAB",
        title: "Looking for 2 video editors/clippers to co-produce a Productivity Series",
        body: "Splitting Shorts revenue and cross-promoting via Creator Pages. Drop your niche and links below.",
        likesCount: 8,
      },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
