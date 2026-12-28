"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { DigitalProduct, ProductLandingCMS } from "@/domain/types";
import type { StandardSpecLabel } from "@/services/product.service";

interface ProductHeroSectionProps {
  product: DigitalProduct;
  profile: ProductLandingCMS;
  standardSpecs: { label: StandardSpecLabel; value: string }[];
  waProductUrl: string;
}

export default function ProductHeroSection({
  product,
  profile,
  standardSpecs,
  waProductUrl,
}: ProductHeroSectionProps) {
  return (
    <section
      id="ikhtisar"
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center scroll-mt-24"
    >
      <div className="lg:col-span-6 space-y-6">
        <div data-pl-rise>
          <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] leading-[1.06] tracking-[-0.035em] text-zinc-900">
            <span className="font-medium text-zinc-700">
              {profile.heroLead}{" "}
            </span>
            <span className="font-extrabold text-emerald-600">
              {profile.heroHighlight}
            </span>
          </h1>
        </div>

        <p
          data-pl-rise
          className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl"
        >
          {product.description}
        </p>

        <div data-pl-rise className="grid grid-cols-3 gap-2 sm:gap-3 max-w-lg pt-1">
          {standardSpecs.map((spec) => (
            <div
              key={spec.label}
              className="rounded-2xl bg-white border border-zinc-200/90 px-3 sm:px-4 py-2.5 sm:py-3"
            >
              <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-zinc-400 truncate">
                {spec.label}
              </p>
              <p className="text-[11px] sm:text-sm font-bold text-zinc-900 mt-0.5 truncate">
                {spec.value}
              </p>
            </div>
          ))}
        </div>

        <div data-pl-rise className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-2">
          <a
            href={waProductUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors shadow-[0_14px_30px_-14px_rgba(24,24,27,0.45)]"
          >
            <span>Pesan {product.title}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <a
            href="#kapabilitas"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white border border-zinc-200/90 hover:border-zinc-900 text-zinc-800 text-xs sm:text-sm font-semibold transition-colors"
          >
            <span>Lihat Fitur</span>
          </a>
        </div>
      </div>

      <div
        data-pl-rise
        className="lg:col-span-6 relative w-full aspect-[16/10] flex items-center justify-center"
      >
        <Image
          src={product.image}
          alt={`Tampilan produk ${product.title}`}
          fill
          priority
          unoptimized={product.image.startsWith("/uploads/")}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain select-none pointer-events-none"
        />
      </div>
    </section>
  );
}
