"use client";

import type { ProductLandingCMS } from "@/domain/types";

interface ProductScenariosSectionProps {
  profile: ProductLandingCMS;
}

export default function ProductScenariosSection({
  profile,
}: ProductScenariosSectionProps) {
  return (
    <section
      id="skenario"
      className="space-y-5 pt-12 border-t border-zinc-200/90 scroll-mt-24"
    >
      <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-900">
        {profile.scenariosTitle}
      </h2>

      <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 divide-y divide-zinc-200/75 overflow-hidden">
        {profile.scenarios.map((sc, idx) => (
          <div
            key={sc.title}
            className="px-6 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-start"
          >
            <div className="lg:col-span-4 flex items-start gap-4">
              <span className="font-mono text-xs font-semibold text-zinc-400 pt-0.5">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                  {sc.sector}
                </span>
                <h3 className="text-base font-bold text-zinc-900 mt-0.5">
                  {sc.title}
                </h3>
              </div>
            </div>
            <p className="lg:col-span-8 text-xs sm:text-sm text-zinc-600 leading-relaxed pl-0 sm:pl-8 lg:pl-0">
              {sc.outcome}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
