import React from "react";

export function Card({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[#273449] bg-[#172238]/90 shadow-[0_8px_30px_rgb(0,0,0,0.25)] backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: React.ReactNode;
  variant?: "default" | "primary" | "cyan" | "success" | "warning" | "danger";
  className?: string;
}) {
  const styles: Record<string, string> = {
    default: "border-[#273449] bg-[#111A2E] text-[#94A3B8]",
    primary: "border-[#7657FF]/40 bg-[#7657FF]/15 text-[#A78BFA]",
    cyan: "border-[#20C7D9]/40 bg-[#20C7D9]/15 text-[#20C7D9]",
    success: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
    warning: "border-amber-500/30 bg-amber-500/15 text-amber-300",
    danger: "border-rose-500/30 bg-rose-500/15 text-rose-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}) {
  const variants: Record<string, string> = {
    primary:
      "bg-gradient-to-r from-[#7657FF] to-[#5E3FE6] text-white shadow-[0_4px_16px_rgba(118,87,255,0.35)] hover:brightness-110",
    secondary:
      "border border-[#273449] bg-[#111A2E] text-[#F8FAFC] hover:border-[#7657FF]/60 hover:bg-[#172238]",
    ghost: "text-[#94A3B8] hover:bg-[#172238] hover:text-[#F8FAFC]",
    danger: "border border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25",
  };
  const sizes: Record<string, string> = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-sm",
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
