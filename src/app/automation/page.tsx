"use client";

import React, { useEffect, useState } from "react";
import { Zap, Play, Trash2, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Rule {
  id: string;
  name: string;
  platform: string;
  keywords: string;
  spellingVariations: string;
  dmMessage: string;
  publicReply: string | null;
  customLink: string | null;
  isActive: boolean;
  executionMode: string;
  triggersCount: number;
  conversionsCount: number;
  logs: { id: string; incomingText: string; matchedTerm: string; recipient: string; status: string }[];
}

export default function AutomationPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("INSTAGRAM");
  const [keywords, setKeywords] = useState("");
  const [variations, setVariations] = useState("");
  const [dmMessage, setDmMessage] = useState("");
  const [customLink, setCustomLink] = useState("");

  const [testRuleId, setTestRuleId] = useState("");
  const [testComment, setTestComment] = useState("");
  const [testResult, setTestResult] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/automations");
    if (res.ok) {
      const d = await res.json();
      setRules(d.rules || []);
      if (!testRuleId && d.rules?.[0]?.id) setTestRuleId(d.rules[0].id);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createRule(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        platform,
        keywords: keywords.split(",").map((s) => s.trim()).filter(Boolean),
        spellingVariations: variations.split(",").map((s) => s.trim()).filter(Boolean),
        dmMessage,
        customLink,
      }),
    });
    if (res.ok) {
      setName("");
      setKeywords("");
      setVariations("");
      setDmMessage("");
      setCustomLink("");
      await load();
    }
  }

  async function toggleRule(rule: Rule) {
    await fetch("/api/automations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: rule.id, isActive: !rule.isActive }),
    });
    await load();
  }

  async function deleteRule(id: string) {
    await fetch(`/api/automations?id=${id}`, { method: "DELETE" });
    await load();
  }

  async function runSimulation(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SIMULATE_TRIGGER",
        ruleId: testRuleId,
        commentText: testComment,
      }),
    });
    const d = await res.json();
    if (d.matched) {
      setTestResult(`Matched "${d.log.matchedTerm}" -> Simulated DM: "${d.dmPreview}"`);
      setTestComment("");
      await load();
    } else {
      setTestResult(d.message || "No match");
    }
  }

  return (
    <AppShell
      title="Automation"
      subtitle="Comment-to-DM workflows with keyword detection, spelling variations, and link tracking."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">New Comment-to-DM Rule</h2>
            <form onSubmit={createRule} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Workflow name"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              />
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                {["INSTAGRAM", "TIKTOK", "YOUTUBE", "FACEBOOK", "X"].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <input
                type="text"
                required
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Keywords (e.g. GUIDE, TEMPLATE)"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              />
              <input
                type="text"
                value={variations}
                onChange={(e) => setVariations(e.target.value)}
                placeholder="Spelling variations (e.g. templet, gide)"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              />
              <textarea
                rows={2}
                required
                value={dmMessage}
                onChange={(e) => setDmMessage(e.target.value)}
                placeholder="Automated DM message…"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              />
              <input
                type="text"
                value={customLink}
                onChange={(e) => setCustomLink(e.target.value)}
                placeholder="Custom link URL"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              />
              <Button type="submit" size="sm" className="w-full">
                <Plus className="h-3.5 w-3.5" /> Create Workflow
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">Test Keyword Matcher</h2>
            <form onSubmit={runSimulation} className="mt-3 space-y-2.5">
              <select
                value={testRuleId}
                onChange={(e) => setTestRuleId(e.target.value)}
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                {rules.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <input
                type="text"
                required
                value={testComment}
                onChange={(e) => setTestComment(e.target.value)}
                placeholder="Simulate comment (e.g. Send me the templet!)"
                className="w-full rounded-lg border border-[#273449] bg-[#0B1020] px-3 py-2 text-xs text-[#F8FAFC]"
              />
              <Button type="submit" variant="secondary" size="sm" className="w-full">
                <Play className="h-3.5 w-3.5 text-[#20C7D9]" /> Simulate Trigger
              </Button>
              {testResult && (
                <div className="rounded-lg border border-[#20C7D9]/30 bg-[#20C7D9]/10 p-2.5 text-xs text-[#20C7D9]">
                  {testResult}
                </div>
              )}
            </form>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {rules.map((rule) => (
            <Card key={rule.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#20C7D9]" />
                    <span className="text-sm font-semibold text-[#F8FAFC]">{rule.name}</span>
                    <Badge variant="primary">{rule.platform}</Badge>
                    <Badge variant={rule.isActive ? "success" : "default"}>
                      {rule.isActive ? "Active" : "Paused"}
                    </Badge>
                    <Badge variant="cyan">{rule.executionMode}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-[#94A3B8]">{rule.dmMessage}</p>
                  {rule.customLink && (
                    <div className="mt-1 text-xs text-[#20C7D9]">{rule.customLink}</div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => toggleRule(rule)}>
                    {rule.isActive ? "Pause" : "Activate"}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => deleteRule(rule.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(JSON.parse(rule.keywords) as string[]).map((k) => (
                  <span key={k} className="rounded bg-[#0B1020] px-2 py-0.5 text-[11px] text-[#F8FAFC]">
                    #{k}
                  </span>
                ))}
                {(JSON.parse(rule.spellingVariations) as string[]).map((v) => (
                  <span key={v} className="rounded bg-[#0B1020] px-2 py-0.5 text-[11px] text-[#94A3B8]">
                    ~{v}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-6 border-t border-[#273449] pt-3 text-xs text-[#94A3B8]">
                <span>Triggers: <strong className="text-[#F8FAFC]">{rule.triggersCount}</strong></span>
                <span>Conversions: <strong className="text-emerald-400">{rule.conversionsCount}</strong></span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
