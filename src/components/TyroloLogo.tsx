import React from "react";

export function TyroloLogo({
  size = 28,
  showWordmark = true,
  className = "",
}: {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Tyrolo logo"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#FFFFFF" />
        {/* Architectural geometric T + broadcast pulse */}
        <path
          d="M8.5 9.5H23.5V13H17.75V23.5H14.25V13H8.5V9.5Z"
          fill="#000000"
        />
        <circle cx="22.5" cy="21.5" r="2" fill="#000000" />
      </svg>
      {showWordmark && (
        <span className="text-sm font-semibold tracking-tight text-white">
          Tyrolo
        </span>
      )}
    </span>
  );
}
