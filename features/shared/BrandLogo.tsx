"use client";

import type { BrandIdentityCMS } from "@/domain/types";
import { normalizeLogoHexColor } from "@/services/brand-logo.service";

interface BrandLogoProps {
  brand: BrandIdentityCMS;
  size?: "sm" | "md" | "lg";
  mode?: "responsive" | "micro" | "both";
  className?: string;
}

const MICRO_SIZE_CLASSES = {
  sm: "h-6 md:h-[22px] [&>svg]:max-w-[40px]",
  md: "h-7 md:h-[26px] [&>svg]:max-w-[48px]",
  lg: "h-9 md:h-9 [&>svg]:max-w-[64px]",
} as const;

const WORDMARK_SIZE_CLASSES = {
  sm: "text-lg sm:text-xl",
  md: "text-xl sm:text-2xl",
  lg: "text-2xl sm:text-[1.65rem]",
} as const;

export default function BrandLogo({
  brand,
  size = "md",
  mode = "responsive",
  className = "",
}: BrandLogoProps) {
  const cleanSvg = (brand.logoSvg || "").trim();
  const hasSvg = cleanSvg.startsWith("<svg") && cleanSvg.endsWith("</svg>");
  const logoColor = normalizeLogoHexColor(brand.logoColor);

  const wordmarkClass =
    mode === "micro"
      ? "hidden"
      : mode === "both"
        ? "inline"
        : hasSvg
          ? "hidden md:inline"
          : "inline";

  return (
    <span
      className={`inline-flex items-center gap-2 font-bold tracking-tighter text-zinc-900 leading-none select-none ${WORDMARK_SIZE_CLASSES[size]} ${className}`}
    >
      {hasSvg && (
        <span
          aria-hidden="true"
          style={{ color: logoColor }}
          className={`inline-flex items-center justify-center shrink-0 [&>svg]:h-full [&>svg]:w-auto [&>svg]:block ${MICRO_SIZE_CLASSES[size]}`}
          dangerouslySetInnerHTML={{ __html: cleanSvg }}
        />
      )}
      <span className={wordmarkClass}>
        {brand.wordmarkPrefix}
        <span className="text-emerald-600">{brand.wordmarkAccent}</span>.
      </span>
    </span>
  );
}
