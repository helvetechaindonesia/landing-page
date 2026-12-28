"use client";

import { Check } from "lucide-react";
import type { LicenseTier, ProductLandingCMS } from "@/domain/types";

interface ProductLicenseSectionProps {
  profile: ProductLandingCMS;
  matchedTier: LicenseTier;
  productTypeValue: string;
}

export default function ProductLicenseSection({
  profile,
  matchedTier,
  productTypeValue,
}: ProductLicenseSectionProps) {
  return (
    <section
      id="lisensi"
      className="pt-12 border-t border-zinc-200/90 scroll-mt-24"
    >
      <div className="rounded-[1.75rem] bg-white border border-zinc-200/90 p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-zinc-900">
              {profile.licenseTitle?.trim() || matchedTier.tagline}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mt-2.5">
              {profile.licenseNote}
            </p>
          </div>

          <div className="pt-5 border-t border-zinc-100 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 px-5 py-3.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Skema Lisensi
              </p>
              <p className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-700 mt-1">
                {matchedTier.licenseName}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 px-5 py-3.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Jenis Produk
              </p>
              <p className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 mt-1">
                {productTypeValue}
              </p>
            </div>
          </div>
        </div>

        <ul className="lg:col-span-6 space-y-3 lg:pl-8 lg:border-l border-zinc-100">
          {matchedTier.highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700"
            >
              <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
