import { prisma } from "./prisma";

export async function getAiModeForWorkspace(workspaceId: string) {
  const configs = await prisma.apiConfig.findMany({
    where: {
      workspaceId,
      provider: { in: ["OPENAI", "ANTHROPIC", "GEMINI"] },
      isEnabled: true,
    },
  });

  const hasEnvKey = Boolean(
    process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY
  );
  const liveConfig = configs.find((c) => c.mode === "LIVE" && c.encryptedKey);

  return {
    mode: liveConfig || hasEnvKey ? ("LIVE_READY" as const) : ("DEMO" as const),
    activeProvider: liveConfig?.provider ?? (hasEnvKey ? "ENV_CONFIGURED" : "TYROLO_DEMO_ENGINE"),
  };
}

export async function generateAssistantReply(params: {
  workspaceId: string;
  prompt: string;
}) {
  const [accounts, posts, analytics, products, automations] = await Promise.all([
    prisma.socialAccount.findMany({ where: { workspaceId: params.workspaceId } }),
    prisma.contentPost.findMany({ where: { workspaceId: params.workspaceId }, take: 5, orderBy: { createdAt: "desc" } }),
    prisma.analyticsSnapshot.findMany({ where: { workspaceId: params.workspaceId }, take: 30, orderBy: { date: "desc" } }),
    prisma.digitalProduct.findMany({ where: { workspaceId: params.workspaceId } }),
    prisma.automationRule.findMany({ where: { workspaceId: params.workspaceId } }),
  ]);

  const totalFollowers = accounts.reduce((sum, a) => sum + a.followersCount, 0);
  const totalViews = analytics.reduce((sum, a) => sum + a.views, 0);
  const totalLikes = analytics.reduce((sum, a) => sum + a.likes, 0);
  const topPlatform = [...accounts].sort((a, b) => b.followersCount - a.followersCount)[0];
  const activeAutomations = automations.filter((a) => a.isActive).length;
  const q = params.prompt.toLowerCase();

  let reply = "";
  if (q.includes("analytics") || q.includes("performance") || q.includes("growth") || q.includes("views")) {
    reply = `Based on your workspace data (**Demo Mode**):\n\n` +
      `- **Total Reach:** ${totalViews.toLocaleString()} views and ${totalLikes.toLocaleString()} likes across ${analytics.length} recent snapshots.\n` +
      `- **Audience:** ${totalFollowers.toLocaleString()} total followers across ${accounts.length} connected accounts.\n` +
      `- **Top Channel:** ${topPlatform ? `${topPlatform.platform} (${topPlatform.handle}) with ${topPlatform.followersCount.toLocaleString()} followers` : "Connect a social account to identify your top channel"}.\n\n` +
      `**Recommendation:** Repurpose your top-performing short-form clips into 9:16 vertical cuts in **Video Studio** and pair them with a Comment-to-DM keyword trigger to capture leads.`;
  } else if (q.includes("monet") || q.includes("revenue") || q.includes("product") || q.includes("sponsor")) {
    reply = `Here is your monetisation snapshot (**Demo Mode**):\n\n` +
      `- **Active Digital Products:** ${products.length} listed in your storefront.\n` +
      `- **Automation Funnel:** ${activeAutomations} active Comment-to-DM workflows driving traffic to your links.\n\n` +
      `**Next High-Leverage Move:** Pin a lead-magnet or preset pack on your **Creator Page** and mention a keyword (e.g., "TEMPLATE") in your next 3 posts so Automation sends the checkout link automatically.`;
  } else if (q.includes("idea") || q.includes("content") || q.includes("script") || q.includes("post")) {
    reply = `Here are 3 tailored content concepts for your ${accounts.length} connected platforms (**Demo Mode**):\n\n` +
      `1. **"My Exact 2026 Creator Workflow"** — 60s breakdown showing how you batch-create once and publish everywhere.\n` +
      `2. **"3 Mistakes Slowing Your Growth"** — Hook with a bold retention stat, then offer your checklist via Comment-to-DM.\n` +
      `3. **"Behind the Scenes of ${posts[0]?.title ?? "My Latest Launch"}"** — Native carousel for X/LinkedIn + 9:16 Reel for Instagram/TikTok.\n\n` +
      `You can send any of these directly to **AI Studio** to generate full scripts and thumbnails.`;
  } else {
    reply = `**Tyrolo AI Assistant (Demo Mode)**\n\n` +
      `I analysed your live workspace state:\n` +
      `- **Connected Channels:** ${accounts.map((a) => `${a.platform} (${a.handle})`).join(", ") || "None yet"}\n` +
      `- **Recent Posts:** ${posts.length} tracked in Content Publishing\n` +
      `- **Active Automations:** ${activeAutomations} workflows\n\n` +
      `Ask me about your **analytics growth**, **content ideas**, **comment-to-DM funnels**, or **monetisation strategy**. To switch from Demo Mode to live LLM inference, add an OpenAI, Anthropic, or Gemini API key in **Settings → API Configuration**.`;
  }

  return {
    content: reply,
    mode: "DEMO" as const,
  };
}

export function generateStudioOutput(toolType: string, prompt: string): { outputText: string; mode: "DEMO" } {
  const topic = prompt.trim() || "Creator productivity workflow";

  switch (toolType) {
    case "SCRIPT":
      return {
        mode: "DEMO",
        outputText: `[DEMO SCRIPT — ${topic}]\n\n00:00 - HOOK: "Most creators spend 12 hours a week re-uploading the same video. Here is the 15-minute system that replaced 6 tools."\n\n00:08 - PROBLEM: Show split-screen of messy folders, spreadsheets, and scheduling tabs.\n\n00:22 - SOLUTION: Walk through batching in Tyrolo Content Library -> resizing 9:16 in Video Studio -> publishing across YouTube Shorts, Reels, and TikTok simultaneously.\n\n00:45 - CTA: "Comment 'SYSTEM' below and I'll DM you my exact workflow template."`,
      };
    case "CAPTION":
      return {
        mode: "DEMO",
        outputText: `[DEMO CAPTIONS — ${topic}]\n\n• Instagram / TikTok:\nStop juggling 5 different creator tools. Create once, grow everywhere. Comment "WORKFLOW" for the full breakdown 👇\n#creator #contentstrategy #workflow\n\n• X (Twitter):\nThe highest-leverage shift I made this year: centralising publishing, analytics, and DM automation in one OS. Here's the exact setup 🧵👇\n\n• YouTube Description:\nIn this video, we break down ${topic} step-by-step, including templates and automation triggers.`,
      };
    case "THUMBNAIL":
      return {
        mode: "DEMO",
        outputText: `[DEMO THUMBNAIL CONCEPT — ${topic}]\n\n• Composition: High-contrast subject on right third, bold 3-word text on left ("1 TOOL. 5X REACH.")\n• Palette: Deep obsidian #0B1020 backdrop with electric violet #7657FF rim light and cyan #20C7D9 highlight arrow.\n• Visual Cue: Clean analytics spike + platform icons converging into one hub.`,
      };
    case "IMAGE":
      return {
        mode: "DEMO",
        outputText: `[DEMO IMAGE PROMPT & PREVIEW — ${topic}]\n\nGenerated in Demo Mode (connect an Image API key in Settings for live pixel generation):\nPrompt: "Futuristic minimalist creator studio desk, dark slate #0B1020 ambient lighting, glowing violet #7657FF and cyan #20C7D9 holographic timeline, ultra-sharp editorial photography."`,
      };
    default:
      return {
        mode: "DEMO",
        outputText: `[DEMO CONTENT IDEAS — ${topic}]\n\n1. Contrarian Hook: "Why posting daily is hurting your reach (and what to do instead)"\n2. Tutorial: "How to turn 1 long-form video into 7 high-converting clips"\n3. Case Study: "How 1 Comment-to-DM automation generated 400+ leads on autopilot"\n4. Behind-the-Scenes: "My exact 2026 creator tech stack & revenue breakdown"`,
      };
  }
}
