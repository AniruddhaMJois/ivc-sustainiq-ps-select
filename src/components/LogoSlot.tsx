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
 * Shows a clean placeholder badge until a real logo file is placed in /public/logos/.
 * Avoids broken-image alt text flashes by only showing <img> after onLoad succeeds.
 */
export function LogoSlot({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  size = "md",
}: LogoSlotProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const sizeClasses =
    size === "lg"
      ? "h-16 w-16 sm:h-20 sm:w-20"
      : size === "sm"
      ? "h-10 w-10"
      : "h-12 w-12";

  return (
    <div
      title={loaded ? alt : `Drop logo at public${src}`}
      className={`${sizeClasses} relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border ${
        loaded
          ? "border-emerald-500/30 bg-white/95 p-1.5 shadow-sm"
          : "border-dashed border-emerald-500/40 bg-emerald-950/60 px-1 text-center"
      }`}
    >
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={
            loaded ? "h-full w-full object-contain" : "sr-only"
          }
        />
      ) : null}

      {!loaded ? (
        <div className="flex flex-col items-center justify-center">
          <span className="text-[10px] font-bold leading-tight tracking-wide text-emerald-200">
            {fallbackTitle}
          </span>
          {fallbackSubtitle ? (
            <span className="mt-0.5 text-[8px] font-medium leading-none text-emerald-300/75">
              {fallbackSubtitle}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
