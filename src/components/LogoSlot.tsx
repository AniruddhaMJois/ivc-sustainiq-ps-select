"use client";

import { useState } from "react";

interface LogoSlotProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Renders a logo image from /public/logos/ when provided, or falls back to
 * a clean badge placeholder until the asset is added.
 */
export function LogoSlot({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  size = "md",
}: LogoSlotProps) {
  const [hasError, setHasError] = useState(false);

  const sizeClasses =
    size === "lg"
      ? "h-16 w-16 sm:h-20 sm:w-20"
      : size === "sm"
      ? "h-9 w-9"
      : "h-11 w-11 sm:h-12 sm:w-12";

  if (!hasError) {
    return (
      <div
        className={`${sizeClasses} flex shrink-0 items-center justify-center rounded-lg border border-emerald-400/25 bg-white/95 p-1.5 shadow-sm`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-contain"
          onError={() => setHasError(true)}
        />
      </div>
    );
  }

  return (
    <div
      title={`Drop logo at public${src}`}
      className={`${sizeClasses} flex shrink-0 flex-col items-center justify-center rounded-lg border border-dashed border-emerald-400/45 bg-emerald-950/50 px-1 text-center`}
    >
      <span className="text-[10px] font-bold leading-tight tracking-wide text-emerald-300">
        {fallbackTitle}
      </span>
      {fallbackSubtitle ? (
        <span className="mt-0.5 text-[8px] font-medium leading-none text-emerald-200/70">
          {fallbackSubtitle}
        </span>
      ) : null}
    </div>
  );
}
