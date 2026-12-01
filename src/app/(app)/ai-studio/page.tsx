"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Generation {
  id: string;
  toolType: string;
  prompt: string;
  outputText: string | null;
  mode: string;
  createdAt: string;
}

const TOOLS = [
  { id: "SCRIPT", label: "Script Writer" },
  { id: "CAPTION", label: "Caption Generator" },
  { id: "THUMBNAIL", label: "Thumbnail Concept" },
  { id: "IMAGE", label: "Image Generator" },
  { id: "IDEAS", label: "Content Ideas" },
];

export default function AiStudioPage() {
  const [toolType, setToolType] = useState("SCRIPT");
  const [prompt, setPrompt] = useState("");
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [mode, setMode] = useState("DEMO");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quotaInfo, setQuotaInfo] = useState<{ used: number; limit: number; planName: string } | null>(null);

  async function load() {
    const res = await fetch("/api/ai/studio");
    if (res.ok) {
      const d = await res.json();
      setMode(d.modeInfo?.mode || "DEMO");
      setGenerations(d.generations || []);
      if (d.quota) setQuotaInfo(d.quota);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await fetch("/api/ai/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolType, prompt }),
    });
    setLoading(false);
    if (res.ok) {
      setPrompt("");
      await load();
    } else {
      const err = await res.json().catch(() => ({}));
      setErrorMsg(err.error || "Unable to generate AI output.");
    }
  }

  return (
    <AppShell
      title="AI Studio"
      subtitle="Generate scripts, captions, thumbnails, image prompts, and viral content ideas."
      actions={
        <div className="flex items-center gap-2">
          {quotaInfo && (
            <Badge variant={quotaInfo.limit === 0 ? "danger" : "default"}>
              {quotaInfo.limit === 0
                ? `${quotaInfo.planName}: AI Locked`
                : `${quotaInfo.used}/${quotaInfo.limit >= 999999 ? "∞" : quotaInfo.limit} AI credits`}
            </Badge>
          )}
          <Badge variant="cyan">{mode} Mode</Badge>
        </div>
      }
    >
      {errorMsg && (
        <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          {errorMsg}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-white">Creative Generator</h2>
          <form onSubmit={generate} className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {TOOLS.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setToolType(t.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    toolType === t.id
                      ? "border-white bg-zinc-900 text-white"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your video topic, audience, or visual concept…"
              className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white"
            />

            <Button type="submit" disabled={loading} className="w-full">
              <Sparkles className="h-4 w-4" />
              {loading ? "Generating…" : "Generate Output"}
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {generations.map((g) => (
            <Card key={g.id} className="p-5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="primary">{g.toolType}</Badge>
                  <Badge variant="cyan">{g.mode}</Badge>
                </div>
                <span className="text-[11px] text-zinc-400">
                  {new Date(g.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="mb-2 text-xs font-medium text-zinc-400">Prompt: {g.prompt}</div>
              <pre className="whitespace-pre-wrap rounded-lg border border-zinc-800 bg-black p-3.5 font-sans text-xs leading-relaxed text-white">
                {g.outputText}
              </pre>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
