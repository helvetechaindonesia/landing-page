"use client";

import { ArrowUpRight, Check } from "lucide-react";
import type { DigitalProduct, ProductLandingCMS } from "@/domain/types";
import { buildWaUrl } from "@/services/contact.service";

interface ProductPricingSectionProps {
  product: DigitalProduct;
  profile: ProductLandingCMS;
  waNumber: string;
}

export default function ProductPricingSection({
  product,
  profile,
  waNumber,
}: ProductPricingSectionProps) {
  if (profile.pricingPlans.length === 0) return null;

  return (
    <section
      id="harga"
      className="space-y-6 pt-12 border-t border-zinc-200/90 scroll-mt-24"
    >
      <div className="space-y-1.5 max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-900">
          {profile.pricingTitle}
        </h2>
        <p className="text-sm text-zinc-600 leading-relaxed">
          {profile.pricingSubtitle}
        </p>
      </div>

      <div
        className={`grid grid-cols-1 gap-5 ${
          profile.pricingPlans.length === 2 ? "md:grid-cols-2" : "lg:grid-cols-3"
        }`}
      >
        {profile.pricingPlans.map((plan) => {
          const planWaUrl = buildWaUrl(
            waNumber,
            `Halo Tim Helvetecha,\n\nSaya tertarik memesan paket "${plan.name}" (${plan.price} ${plan.period}) untuk produk ${product.title}.\n\nNama:\nBisnis / Instansi:\n\nTerima kasih.`
          );
          return (
            <article
              key={plan.id}
              className={`rounded-[1.75rem] p-7 flex flex-col justify-between gap-6 transition-colors ${
                plan.highlighted
                  ? "bg-white border-2 border-emerald-600 shadow-[0_24px_56px_-24px_rgba(5,150,105,0.22)]"
                  : "bg-white border border-zinc-200/90"
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-zinc-900">
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full ${
                        plan.highlighted
                          ? "bg-emerald-600 text-white"
                          : "bg-[#F4F4F2] border border-zinc-200 text-zinc-700"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-3xl font-black tracking-[-0.03em] text-zinc-900">
                    {plan.price}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-400 mt-0.5">
                    {plan.period}
                  </p>
                </div>

                <p className="text-xs sm:text-[13.5px] text-zinc-600 leading-relaxed">
                  {plan.description}
                </p>

                <ul className="space-y-2.5 pt-4 border-t border-zinc-100">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-700"
                    >
                      <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={planWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                  plan.highlighted
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-zinc-900 hover:bg-emerald-700 text-white"
                }`}
              >
                <span>{plan.ctaLabel || `Pesan ${plan.name}`}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
