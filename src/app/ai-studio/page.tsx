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

  async function load() {
    const res = await fetch("/api/ai/studio");
    if (res.ok) {
      const d = await res.json();
      setMode(d.modeInfo?.mode || "DEMO");
      setGenerations(d.generations || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    const res = await fetch("/api/ai/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolType, prompt }),
    });
    setLoading(false);
    if (res.ok) {
      setPrompt("");
      await load();
    }
  }

  return (
    <AppShell
      title="AI Studio"
      subtitle="Generate scripts, captions, thumbnails, image prompts, and viral content ideas."
      actions={<Badge variant="cyan">{mode} Mode</Badge>}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[#F8FAFC]">Creative Generator</h2>
          <form onSubmit={generate} className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {TOOLS.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setToolType(t.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    toolType === t.id
                      ? "border-[#7657FF] bg-[#7657FF]/20 text-[#F8FAFC]"
                      : "border-[#273449] bg-[#111A2E] text-[#94A3B8]"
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
              className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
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
                <span className="text-[11px] text-[#94A3B8]">
                  {new Date(g.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="mb-2 text-xs font-medium text-[#94A3B8]">Prompt: {g.prompt}</div>
              <pre className="whitespace-pre-wrap rounded-lg border border-[#273449] bg-[#0B1020] p-3.5 font-sans text-xs leading-relaxed text-[#F8FAFC]">
                {g.outputText}
              </pre>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
