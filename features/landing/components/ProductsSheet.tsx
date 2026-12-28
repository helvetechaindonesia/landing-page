"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  KeyRound,
  Layers,
  Mail,
  MessageCircle,
  SlidersHorizontal,
} from "lucide-react";
import type { SheetTab } from "@/domain/types";
import { buildGmailUrl, buildWaUrl } from "@/services/contact.service";
import { buildProductSubdomainUrl } from "@/services/product.service";
import { useSiteCMS } from "@/state/cms-context";
import ProductVideoCard from "./ProductVideoCard";

interface ProductsSheetProps {
  onNavigateTab: (tab: SheetTab) => void;
}

const licenseIconMap = {
  layers: Layers,
  sliders: SlidersHorizontal,
  key: KeyRound,
  flask: FlaskConical,
} as const;

export default function ProductsSheet({ onNavigateTab }: ProductsSheetProps) {
  const { cms } = useSiteCMS();
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const products = cms.products;
  const total = products.length || 1;
  const activeIndex = ((step % total) + total) % total;
  const activeProduct = products[activeIndex] || products[0];

  const handlePrev = () => {
    setStep((s) => s - 1);
    setIsPlaying(true);
  };

  const handleNext = () => {
    setStep((s) => s + 1);
    setIsPlaying(true);
  };

  const handleOpenProductPage = () => {
    window.location.assign(buildProductSubdomainUrl(activeProduct.id));
  };

  const waOrderUrl = buildWaUrl(cms.brand.waNumber, cms.brand.waConsultTemplate);
  const emailConsultUrl = buildGmailUrl(
    cms.brand.emailAddress,
    cms.brand.emailConsultSubject,
    cms.brand.emailConsultBody
  );

  const visibleOffsets = [-1, 0, 1, 2, 3, 4];

  return (
    <div className="space-y-12 sm:space-y-20">
      {/* Mobile Quick Product Line Switcher Pills */}
      <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {products.map((p, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setStep(idx);
                setIsPlaying(true);
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                isCurrent
                  ? "bg-emerald-600 text-white"
                  : "bg-white border border-zinc-200 text-zinc-600"
              }`}
            >
              {p.title}
            </button>
          );
        })}
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-center lg:min-h-[620px]">
        <div className="lg:col-span-8 flex flex-col items-start text-left space-y-4 sm:space-y-5 lg:pr-4">
          <div className="w-full max-w-[740px] flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Produk sebelumnya"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-zinc-200/90 hover:border-zinc-900 hover:text-zinc-950 text-zinc-700 shadow-[0_6px_18px_-8px_rgba(24,24,27,0.2)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="relative flex-1 aspect-[16/9] flex items-center justify-center">
              <Image
                key={activeProduct.id}
                src={activeProduct.image}
                alt={`Tampilan perangkat ${activeProduct.title}`}
                fill
                priority
                unoptimized={activeProduct.image.startsWith("/uploads/")}
                sizes="(max-width: 1024px) 100vw, 660px"
                className="object-contain object-center select-none pointer-events-none"
              />
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Produk berikutnya"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-zinc-900 hover:bg-zinc-900 hover:text-white text-zinc-900 shadow-[0_6px_18px_-8px_rgba(24,24,27,0.2)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="space-y-1.5 pt-1">
            <h2 className="text-2xl sm:text-4xl xl:text-5xl font-bold tracking-[-0.035em] text-zinc-900 leading-tight">
              {activeProduct.title}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-emerald-700">
              {activeProduct.subtitle}
            </p>
          </div>

          <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed max-w-3xl">
            {activeProduct.description}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3 w-full">
            <button
              type="button"
              onClick={handleOpenProductPage}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-sm font-semibold tracking-wide transition-colors duration-200 shadow-[0_14px_30px_-14px_rgba(24,24,27,0.5)] cursor-pointer"
            >
              <span>Lihat Produk</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Centered 9:16 Video Card */}
        <div className="lg:hidden flex justify-center py-2">
          <div className="relative w-[250px] sm:w-[290px] aspect-[9/16] select-none shrink-0">
            <ProductVideoCard
              key={activeProduct.id}
              product={activeProduct}
              offset={0}
              isActive={true}
              isPlaying={isPlaying}
              isMuted={isMuted}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onToggleMute={() => setIsMuted((m) => !m)}
              onSelectCard={() => setIsPlaying((p) => !p)}
            />
          </div>
        </div>

        {/* Desktop Right-Bleeding Infinite 9:16 Video Stack */}
        <div className="hidden lg:flex lg:col-span-4 relative items-center justify-start lg:w-[calc(44vw)] py-6 overflow-visible">
          <div
            className="relative w-[280px] sm:w-[320px] xl:w-[350px] aspect-[9/16] select-none shrink-0"
            style={{ clipPath: "inset(-60px -100vw -60px 0px)" }}
          >
            {visibleOffsets.map((offset) => {
              const slot = step + offset;
              const productIdx = ((slot % total) + total) % total;
              const product = products[productIdx];

              return (
                <ProductVideoCard
                  key={slot}
                  product={product}
                  offset={offset}
                  isActive={offset === 0}
                  isPlaying={isPlaying}
                  isMuted={isMuted}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  onToggleMute={() => setIsMuted((m) => !m)}
                  onSelectCard={() => {
                    setStep(slot);
                    setIsPlaying(true);
                  }}
                />
              );
            })}
          </div>
        </div>
      </section>

      <section className="space-y-6 pt-10 border-t border-zinc-200/90">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-700 font-semibold">
              Jenis Produk &amp; Sistem Lisensi
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-900 mt-1">
              Skema Produk &amp; Lisensi Helvetecha
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("partnership")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer w-fit"
          >
            <span>Lihat Alur Partnership</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {cms.licenseTiers.map((tier) => {
            const Icon = licenseIconMap[tier.icon];
            return (
              <article
                key={tier.id}
                className="group tactile-surface rounded-[1.75rem] border border-zinc-200/90 hover:border-emerald-500/45 p-6 flex flex-col justify-between transition-colors duration-200"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-[#F4F4F2] border border-zinc-200/80 text-emerald-700 group-hover:bg-emerald-600 group-hover:border-emerald-600 group-hover:text-white flex items-center justify-center transition-colors duration-200">
                      <Icon className="w-5 h-5" strokeWidth={1.8} />
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800">
                      {tier.licenseName}
                    </span>
                  </div>

                  <h4 className="text-xl font-bold tracking-[-0.025em] text-zinc-900 mb-1 leading-snug">
                    {tier.productType}
                  </h4>
                  <p className="text-xs font-semibold text-emerald-700 mb-3">
                    {tier.tagline}
                  </p>
                  <p className="text-[13px] text-zinc-600 leading-relaxed mb-5">
                    {tier.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100">
                  <ul className="space-y-2">
                    {tier.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs text-zinc-700 leading-relaxed"
                      >
                        <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[2rem] bg-zinc-900 p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_24px_60px_-20px_rgba(24,24,27,0.45)]">
        <div className="space-y-2.5 max-w-xl">
          <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight">
            Siap Merancang Sistem yang Mengikuti Cara Kerja Bisnis Anda?
          </h3>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Ceritakan tantangan operasional Anda kepada tim konsultan dan
            engineer kami.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
          <a
            href={waOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Diskusi via WhatsApp</span>
          </a>
          <a
            href={emailConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Kirim Email</span>
          </a>
        </div>
      </section>
    </div>
  );
}
