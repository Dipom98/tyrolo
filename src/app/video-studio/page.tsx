"use client";

import React, { useEffect, useState } from "react";
import { Film, Scissors, Trash2, Terminal } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface VideoProject {
  id: string;
  title: string;
  aspectRatio: string;
  trimStartSec: number;
  trimEndSec: number;
  status: string;
  ffmpegCommand: string | null;
  sourceAsset: { title: string; fileName: string } | null;
}

interface VideoAsset {
  id: string;
  title: string;
  fileName: string;
}

export default function VideoStudioPage() {
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [videoAssets, setVideoAssets] = useState<VideoAsset[]>([]);
  const [title, setTitle] = useState("");
  const [sourceAssetId, setSourceAssetId] = useState("");
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [trimStartSec, setTrimStartSec] = useState("0");
  const [trimEndSec, setTrimEndSec] = useState("45");
  const [subtitleText, setSubtitleText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const res = await fetch("/api/video-studio");
    if (res.ok) {
      const d = await res.json();
      setProjects(d.projects || []);
      setVideoAssets(d.videoAssets || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const subtitles = subtitleText.trim()
      ? [{ start: Number(trimStartSec), end: Number(trimEndSec), text: subtitleText.trim() }]
      : [];

    const res = await fetch("/api/video-studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        sourceAssetId: sourceAssetId || null,
        aspectRatio,
        trimStartSec: Number(trimStartSec),
        trimEndSec: Number(trimEndSec),
        subtitles,
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      setTitle("");
      setSubtitleText("");
      await load();
    }
  }

  async function deleteProject(id: string) {
    await fetch(`/api/video-studio?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <AppShell
      title="Video Studio"
      subtitle="Trim, resize for Shorts/Reels/TikTok, attach subtitles, and queue FFmpeg render jobs."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[#F8FAFC]">New Video Render Job</h2>
          <form onSubmit={createProject} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Project Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Launch Reel Cut"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Source Video (Library)</label>
              <select
                value={sourceAssetId}
                onChange={(e) => setSourceAssetId(e.target.value)}
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
              >
                <option value="">Select a video asset…</option>
                {videoAssets.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.fileName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Target Aspect Ratio</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
              >
                <option value="9:16">9:16 Vertical (Reels / Shorts / TikTok)</option>
                <option value="16:9">16:9 Widescreen (YouTube)</option>
                <option value="1:1">1:1 Square (Feed)</option>
                <option value="4:5">4:5 Portrait (Instagram)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Trim Start (sec)</label>
                <input
                  type="number"
                  min={0}
                  value={trimStartSec}
                  onChange={(e) => setTrimStartSec(e.target.value)}
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Trim End (sec)</label>
                <input
                  type="number"
                  min={1}
                  value={trimEndSec}
                  onChange={(e) => setTrimEndSec(e.target.value)}
                  className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">Burn-in Subtitle Overlay</label>
              <input
                type="text"
                value={subtitleText}
                onChange={(e) => setSubtitleText(e.target.value)}
                placeholder="Optional caption overlay text…"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-sm text-[#F8FAFC]"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              <Scissors className="h-4 w-4" />
              {submitting ? "Queuing Render…" : "Build & Queue FFmpeg Job"}
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {projects.map((p) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Film className="h-4 w-4 text-[#7657FF]" />
                    <span className="text-sm font-semibold text-[#F8FAFC]">{p.title}</span>
                    <Badge variant="primary">{p.aspectRatio}</Badge>
                    <Badge variant="cyan">{p.status}</Badge>
                  </div>
                  <div className="mt-1 text-xs text-[#94A3B8]">
                    Source: {p.sourceAsset?.title ?? "Custom"} · Trim: {p.trimStartSec}s → {p.trimEndSec}s
                  </div>
                </div>
                <button
                  onClick={() => deleteProject(p.id)}
                  className="text-[#94A3B8] hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {p.ffmpegCommand && (
                <div className="mt-3 rounded-lg border border-[#273449] bg-[#0B1020] p-3">
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#20C7D9]">
                    <Terminal className="h-3.5 w-3.5" /> Generated FFmpeg Pipeline Command
                  </div>
                  <code className="block break-all text-[11px] text-[#94A3B8]">
                    {p.ffmpegCommand}
                  </code>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
