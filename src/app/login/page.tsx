"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Lock, Mail, User, Building2, ArrowLeft } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { TyroloLogo } from "@/components/TyroloLogo";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, workspaceName: workspaceName || undefined };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    setMode("login");
    setEmail("alex@tyrolo.io");
    setPassword("TyroloDemo2026!");
    setError(null);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4 py-12">
      <div className="mb-8 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Tyrolo Home
        </Link>
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <TyroloLogo size={40} showWordmark={false} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Sign in to Tyrolo
          </h1>
          <p className="mt-1 text-sm text-zinc-400">Create once. Grow everywhere.</p>
        </div>

        <Card className="p-6">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-zinc-800 bg-black p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-md py-1.5 text-xs font-medium transition ${
                mode === "login"
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-md py-1.5 text-xs font-medium transition ${
                mode === "register"
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              Create Workspace
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full rounded-lg border border-zinc-800 bg-black py-2 pl-9 pr-3 text-sm text-white focus:border-zinc-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                    Workspace Name
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      placeholder="Alex Rivera Studio"
                      className="w-full rounded-lg border border-zinc-800 bg-black py-2 pl-9 pr-3 text-sm text-white focus:border-zinc-500 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@tyrolo.io"
                  className="w-full rounded-lg border border-zinc-800 bg-black py-2 pl-9 pr-3 text-sm text-white focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-zinc-800 bg-black py-2 pl-9 pr-3 text-sm text-white focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading
                ? "Authenticating…"
                : mode === "login"
                  ? "Sign In to Tyrolo"
                  : "Create Creator Workspace"}
            </Button>
          </form>

          <div className="mt-4 border-t border-zinc-800 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={fillDemo}
              className="w-full"
            >
              <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
              Use Demo Account (alex@tyrolo.io)
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
