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
 * a clean styled placeholder badge until the organizer drops in the asset.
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
      ? "h-14 w-14 sm:h-16 sm:w-16"
      : size === "sm"
      ? "h-10 w-10"
      : "h-12 w-12 sm:h-14 sm:w-14";

  if (!hasError) {
    return (
      <div
        className={`${sizeClasses} relative flex shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/95 p-1.5 shadow-sm`}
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
      title={`Logo placeholder: place file at public${src}`}
      className={`${sizeClasses} flex shrink-0 flex-col items-center justify-center rounded-lg border border-dashed border-emerald-300/60 bg-white/10 px-1 text-center backdrop-blur-xs`}
    >
      <span className="text-[10px] font-bold leading-tight tracking-wide text-emerald-100 sm:text-xs">
        {fallbackTitle}
      </span>
      {fallbackSubtitle ? (
        <span className="mt-0.5 text-[8px] font-medium leading-none text-emerald-200/80">
          {fallbackSubtitle}
        </span>
      ) : null}
    </div>
  );
}
