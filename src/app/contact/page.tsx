"use client";

import React, { useState } from "react";
import { Mail, MessageSquare, CheckCircle2 } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { Button } from "@/components/ui/primitives";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Creator Support");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <PublicHeader />

      <section className="border-b border-zinc-900 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 inline-flex rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400">
            Contact & Support
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Get in touch with the Tyrolo team.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400 sm:text-base">
            Questions about Studio plans, custom OAuth 2.0 integrations, or creator migrations?
            Send us a note below.
          </p>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-5">
              <Mail className="mb-2.5 h-4 w-4 text-white" />
              <div className="text-sm font-semibold text-white">Direct Email</div>
              <p className="mt-1 text-xs text-zinc-400">support@tyrolo.io</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-5">
              <MessageSquare className="mb-2.5 h-4 w-4 text-white" />
              <div className="text-sm font-semibold text-white">Enterprise & Studio</div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Dedicated onboarding for multi-channel creator teams, agencies, and media brands.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-[#0A0A0C] p-6 lg:col-span-3">
            {sent ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 className="mb-3 h-8 w-8 text-white" />
                <h2 className="text-base font-semibold text-white">Message received</h2>
                <p className="mt-1 max-w-sm text-xs text-zinc-400">
                  Thanks for reaching out. Our team will respond to your inquiry shortly.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-5"
                  onClick={() => setSent(false)}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-zinc-400">Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-zinc-400">Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@studio.io"
                      className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-zinc-400">Topic</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
                  >
                    <option value="Creator Support">Creator Support</option>
                    <option value="Studio & Team Plans">Studio & Team Plans</option>
                    <option value="API & OAuth Integrations">API & OAuth Integrations</option>
                    <option value="Partnerships">Partnerships</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-zinc-400">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your creator workflow or question…"
                    className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
                  />
                </div>

                <Button type="submit" className="w-full">
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
