import { prisma } from "./prisma";

interface ResolvedAiProvider {
  provider: "OPENAI" | "ANTHROPIC" | "GEMINI" | "DEMO";
  apiKey: string | null;
}

export async function resolveAiProvider(workspaceId: string): Promise<ResolvedAiProvider> {
  const configs = await prisma.apiConfig.findMany({
    where: {
      workspaceId,
      provider: { in: ["OPENAI", "ANTHROPIC", "GEMINI"] },
      isEnabled: true,
      mode: "LIVE",
    },
  });

  for (const name of ["OPENAI", "ANTHROPIC", "GEMINI"] as const) {
    const dbCfg = configs.find((c) => c.provider === name && c.encryptedKey);
    if (dbCfg?.encryptedKey) {
      return { provider: name, apiKey: dbCfg.encryptedKey };
    }
  }

  if (process.env.OPENAI_API_KEY) return { provider: "OPENAI", apiKey: process.env.OPENAI_API_KEY };
  if (process.env.ANTHROPIC_API_KEY) return { provider: "ANTHROPIC", apiKey: process.env.ANTHROPIC_API_KEY };
  if (process.env.GEMINI_API_KEY) return { provider: "GEMINI", apiKey: process.env.GEMINI_API_KEY };

  return { provider: "DEMO", apiKey: null };
}

export async function getAiModeForWorkspace(workspaceId: string) {
  const resolved = await resolveAiProvider(workspaceId);
  return {
    mode: resolved.provider === "DEMO" ? ("DEMO" as const) : ("LIVE" as const),
    activeProvider: resolved.provider,
  };
}

async function callLiveLlm(params: {
  provider: "OPENAI" | "ANTHROPIC" | "GEMINI";
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<string> {
  if (params.provider === "OPENAI") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${params.apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: params.systemPrompt },
          { role: "user", content: params.userPrompt },
        ],
        temperature: 0.7,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || "No response from OpenAI.";
  }

  if (params.provider === "ANTHROPIC") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": params.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-haiku-latest",
        max_tokens: 1024,
        system: params.systemPrompt,
        messages: [{ role: "user", content: params.userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic error: ${res.status}`);
    const data = await res.json();
    return data.content?.[0]?.text?.trim() || "No response from Anthropic.";
  }

  // GEMINI
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      params.apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${params.systemPrompt}\n\nUser request:\n${params.userPrompt}` }],
          },
        ],
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini error: ${res.status}`);
  const data = await res.json();
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    "No response from Gemini."
  );
}

export async function generateAssistantReply(params: {
  workspaceId: string;
  prompt: string;
}) {
  const [resolved, accounts, posts, analytics, products, automations] = await Promise.all([
    resolveAiProvider(params.workspaceId),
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

  if (resolved.provider !== "DEMO" && resolved.apiKey) {
    try {
      const systemPrompt =
        `You are Tyrolo AI, an expert creator growth & monetisation strategist. ` +
        `Live workspace context: ${accounts.length} connected accounts (${totalFollowers.toLocaleString()} total followers, top channel: ${topPlatform?.platform ?? "none"}), ` +
        `${totalViews.toLocaleString()} recent views, ${totalLikes.toLocaleString()} likes, ${posts.length} recent posts, ` +
        `${activeAutomations} active Comment-to-DM automations, and ${products.length} digital products. ` +
        `Be concise, practical, and reference the creator's real numbers.`;

      const liveReply = await callLiveLlm({
        provider: resolved.provider,
        apiKey: resolved.apiKey,
        systemPrompt,
        userPrompt: params.prompt,
      });

      return { content: liveReply, mode: "LIVE" as const };
    } catch (err) {
      console.error("Live AI fallback to Demo Mode:", err);
    }
  }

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
      `Ask me about your **analytics growth**, **content ideas**, **comment-to-DM funnels**, or **monetisation strategy**. To enable live LLM responses, add an OpenAI, Anthropic, or Gemini API key in **Settings → API Configuration**.`;
  }

  return {
    content: reply,
    mode: "DEMO" as const,
  };
}

export async function generateStudioOutput(
  workspaceId: string,
  toolType: string,
  prompt: string
): Promise<{ outputText: string; mode: "DEMO" | "LIVE" }> {
  const resolved = await resolveAiProvider(workspaceId);
  const topic = prompt.trim() || "Creator productivity workflow";

  if (resolved.provider !== "DEMO" && resolved.apiKey) {
    try {
      const systemPrompt = `You are Tyrolo AI Studio. Generate high-converting, ready-to-publish ${toolType} content for a creator. Keep formatting clean and actionable.`;
      const outputText = await callLiveLlm({
        provider: resolved.provider,
        apiKey: resolved.apiKey,
        systemPrompt,
        userPrompt: `Tool: ${toolType}\nTopic/Prompt: ${topic}`,
      });
      return { outputText, mode: "LIVE" };
    } catch (err) {
      console.error("Live AI Studio fallback to Demo Mode:", err);
    }
  }

  switch (toolType) {
    case "SCRIPT":
      return {
        mode: "DEMO",
        outputText: `[DEMO SCRIPT — ${topic}]\n\n00:00 - HOOK: "Most creators spend 12 hours a week re-uploading the same video. Here is the 15-minute system that replaced 6 tools."\n\n00:08 - PROBLEM: Show split-screen of messy folders, spreadsheets, and scheduling tabs.\n\n00:22 - SOLUTION: Walk through batching in Tyrolo Content Library -> resizing 9:16 in Video Studio -> publishing across YouTube Shorts, Reels, and TikTok simultaneously.\n\n00:45 - CTA: "Comment 'SYSTEM' below and I'll DM you my exact workflow template."`,
      };
    case "CAPTION":
      return {
        mode: "DEMO",
        outputText: `[DEMO CAPTIONS — ${topic}]\n\n• Instagram / TikTok:\nStop juggling 5 different creator tools. Create once, grow everywhere. Comment "WORKFLOW" for the full breakdown\n#creator #contentstrategy #workflow\n\n• X (Twitter):\nThe highest-leverage shift I made this year: centralising publishing, analytics, and DM automation in one OS. Here's the exact setup:\n\n• YouTube Description:\nIn this video, we break down ${topic} step-by-step, including templates and automation triggers.`,
      };
    case "THUMBNAIL":
      return {
        mode: "DEMO",
        outputText: `[DEMO THUMBNAIL CONCEPT — ${topic}]\n\n• Composition: High-contrast subject on right third, bold 3-word text on left ("1 TOOL. 5X REACH.")\n• Palette: Crisp high-contrast monochrome with sharp rim light.\n• Visual Cue: Clean analytics spike + platform icons converging into one hub.`,
      };
    case "IMAGE":
      return {
        mode: "DEMO",
        outputText: `[DEMO IMAGE PROMPT & PREVIEW — ${topic}]\n\nGenerated in Demo Mode (connect an OpenAI/Gemini/Anthropic API key in Settings for live generation):\nPrompt: "Minimalist monochrome creator studio desk, matte black hardware, architectural key lighting, ultra-sharp editorial photography."`,
      };
    default:
      return {
        mode: "DEMO",
        outputText: `[DEMO CONTENT IDEAS — ${topic}]\n\n1. Contrarian Hook: "Why posting daily is hurting your reach (and what to do instead)"\n2. Tutorial: "How to turn 1 long-form video into 7 high-converting clips"\n3. Case Study: "How 1 Comment-to-DM automation generated 400+ leads on autopilot"\n4. Behind-the-Scenes: "My exact 2026 creator tech stack & revenue breakdown"`,
      };
  }
}
