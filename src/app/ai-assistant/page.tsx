"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Send, Bot, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Message {
  id: string;
  role: string;
  content: string;
  mode: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
}

export default function AiAssistantPage() {
  const [mode, setMode] = useState("DEMO");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  async function load(selectId?: string) {
    const res = await fetch("/api/ai/assistant");
    if (res.ok) {
      const d = await res.json();
      setMode(d.modeInfo?.mode || "DEMO");
      setConversations(d.conversations || []);
      if (selectId) setActiveId(selectId);
      else if (!activeId && d.conversations?.[0]?.id) setActiveId(d.conversations[0].id);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeConvo = conversations.find((c) => c.id === activeId) ?? null;

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    setSending(true);
    const res = await fetch("/api/ai/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: activeId, message: input }),
    });
    setSending(false);
    if (res.ok) {
      const d = await res.json();
      setInput("");
      await load(d.conversationId);
    }
  }

  return (
    <AppShell
      title="AI Assistant"
      subtitle="Data-aware creator strategist analysing your channels, posts, and revenue."
      actions={
        <div className="flex items-center gap-2">
          <Badge variant={mode === "DEMO" ? "cyan" : "success"}>
            {mode === "DEMO" ? "Demo Mode Active" : "Live Provider Ready"}
          </Badge>
          <Link href="/settings">
            <Button variant="secondary" size="sm">Configure API Keys</Button>
          </Link>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Conversations
            </span>
            <Button size="sm" variant="secondary" onClick={() => setActiveId(null)}>
              New Chat
            </Button>
          </div>
          <div className="space-y-1.5">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`w-full truncate rounded-lg px-3 py-2 text-left text-xs ${
                  activeId === c.id
                    ? "bg-[#7657FF]/20 text-[#F8FAFC]"
                    : "text-[#94A3B8] hover:bg-[#111A2E]"
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex h-[560px] flex-col p-5 lg:col-span-3">
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {!activeConvo ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Bot className="mb-3 h-10 w-10 text-[#20C7D9]" />
                <p className="text-sm font-medium text-[#F8FAFC]">
                  Ask Tyrolo AI about your workspace
                </p>
                <p className="mt-1 max-w-md text-xs text-[#94A3B8]">
                  Try: &ldquo;Analyse my channel analytics&rdquo;, &ldquo;Suggest content ideas&rdquo;, or &ldquo;How can I increase monetisation?&rdquo;
                </p>
              </div>
            ) : (
              activeConvo.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "USER" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm ${
                      m.role === "USER"
                        ? "bg-[#7657FF] text-white"
                        : "border border-[#273449] bg-[#111A2E] text-[#F8FAFC]"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={sendMessage} className="mt-4 flex gap-2 border-t border-[#273449] pt-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about analytics, content strategy, or monetisation…"
              className="flex-1 rounded-lg border border-[#273449] bg-[#0B1020] px-3.5 py-2 text-sm text-[#F8FAFC]"
            />
            <Button type="submit" disabled={sending}>
              <Sparkles className="h-4 w-4" />
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
