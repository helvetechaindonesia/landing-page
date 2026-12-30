"use client";

import { useEffect, useRef, useState } from "react";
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
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { DigitalProduct, SheetTab } from "@/domain/types";
import { buildGmailUrl, buildWaUrl } from "@/services/contact.service";
import { buildProductSubdomainUrl } from "@/services/product.service";
import { useSiteCMS } from "@/state/cms-context";
import MobileInfiniteStack from "./MobileInfiniteStack";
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

function MobileVideoReelCard({
  product,
  isActive,
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
}: {
  product: DigitalProduct;
  isActive: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isActive) {
      video.pause();
      video.muted = true;
      return;
    }

    video.muted = isMuted;
    if (isPlaying) {
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {
          if (!video.muted) {
            video.muted = true;
            video.play().catch(() => {});
          }
        });
      }
    } else {
      video.pause();
    }
  }, [isActive, isPlaying, isMuted, product.video]);

  return (
    <div
      role="button"
      tabIndex={isActive ? 0 : -1}
      onClick={() => {
        if (isActive) onTogglePlay();
      }}
      onKeyDown={(e) => {
        if (isActive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onTogglePlay();
        }
      }}
      aria-label={
        isActive
          ? isPlaying
            ? `Jeda video ${product.title}`
            : `Putar video ${product.title}`
          : product.title
      }
      className="relative w-full h-full rounded-[2rem] overflow-hidden bg-zinc-950 border border-zinc-900/15 shadow-[0_24px_54px_-18px_rgba(15,23,42,0.42)]"
    >
      <video
        key={product.video}
        ref={videoRef}
        src={product.video}
        poster={product.poster || undefined}
        loop
        muted={!isActive || isMuted}
        playsInline
        preload={product.poster ? "none" : "metadata"}
        className="w-full h-full object-cover select-none pointer-events-none"
      />

      {isActive && !isPlaying && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-zinc-950/20">
          <div className="w-16 h-16 rounded-full bg-white/92 text-zinc-900 flex items-center justify-center shadow-xl">
            <Play className="w-7 h-7 fill-current ml-1" />
          </div>
        </div>
      )}

      {isActive && (
        <div
          className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Jeda video" : "Putar video"}
            className="w-10 h-10 rounded-full bg-zinc-950/75 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? "Aktifkan suara" : "Bisukan suara"}
            className="w-10 h-10 rounded-full bg-zinc-950/75 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProductsSheet({ onNavigateTab }: ProductsSheetProps) {
  const { cms } = useSiteCMS();
  const [step, setStep] = useState(0);
  // Point 7: Never autoplay by default on any viewport; user taps Play explicitly
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const products = cms.products;
  const total = products.length || 1;
  const activeIndex = ((step % total) + total) % total;
  const activeProduct = products[activeIndex] || products[0];

  const handleStepChange = (nextStep: number) => {
    setStep(nextStep);
    setIsPlaying(false);
  };

  const handlePrev = () => handleStepChange(step - 1);
  const handleNext = () => handleStepChange(step + 1);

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
    <div className="space-y-14 sm:space-y-20">
      {/* ==================== MOBILE HERO & VIDEO STACK (WIREFRAME 2) ==================== */}
      <section className="lg:hidden space-y-8">
        <div className="space-y-4 text-left">
          {/* Banner Produk dengan tombol < > melayang di kiri & kanan */}
          <div className="relative w-full aspect-[16/10] flex items-center justify-center">
            <Image
              key={`${activeProduct.id}:${activeProduct.image}`}
              src={activeProduct.image}
              alt={`Tampilan perangkat ${activeProduct.title}`}
              fill
              priority
              unoptimized={activeProduct.image.startsWith("/uploads/")}
              sizes="100vw"
              className="object-contain object-center select-none pointer-events-none px-6"
            />

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Produk sebelumnya"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-zinc-200/90 text-zinc-800 shadow-[0_6px_18px_-6px_rgba(24,24,27,0.28)] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Produk berikutnya"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-zinc-900 text-white shadow-[0_6px_18px_-6px_rgba(24,24,27,0.35)] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-[-0.035em] text-zinc-900 leading-tight">
              {activeProduct.title}
            </h2>
            <p className="text-sm font-semibold text-emerald-700">
              {activeProduct.subtitle}
            </p>
          </div>

          <p className="text-sm text-zinc-600 leading-relaxed">
            {activeProduct.description}
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={handleOpenProductPage}
              className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold tracking-wide transition-colors shadow-[0_14px_30px_-14px_rgba(24,24,27,0.5)] cursor-pointer"
            >
              <span>Lihat Produk</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Centered Infinite Video Stack (Mengisi Kiri & Kanan, Swipeable) */}
        <MobileInfiniteStack
          items={products}
          step={step}
          onChangeStep={handleStepChange}
          cardWidthClass="w-[70vw] max-w-[285px]"
          stageHeightClass="h-[465px]"
          renderCard={(product, { isActive }) => (
            <MobileVideoReelCard
              product={product}
              isActive={isActive}
              isPlaying={isPlaying}
              isMuted={isMuted}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onToggleMute={() => setIsMuted((m) => !m)}
            />
          )}
        />
      </section>

      {/* ==================== DESKTOP HERO & VIDEO STACK (100% UNTOUCHED) ==================== */}
      <section className="hidden lg:grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-center min-h-[620px]">
        <div className="lg:col-span-8 flex flex-col items-start text-left space-y-5 lg:pr-4">
          <div className="w-full max-w-[740px] flex items-center gap-3 sm:gap-4">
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
                key={`${activeProduct.id}:${activeProduct.image}`}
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
            <h2 className="text-3xl sm:text-4xl xl:text-5xl font-bold tracking-[-0.035em] text-zinc-900 leading-tight">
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
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-200 shadow-[0_14px_30px_-14px_rgba(24,24,27,0.5)] cursor-pointer"
            >
              <span>Lihat Produk</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 relative flex items-center justify-center lg:justify-start lg:w-[calc(44vw)] py-6 overflow-visible">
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
                  onSelectCard={() => handleStepChange(slot)}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SKEMA PRODUK & LISENSI ==================== */}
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

        {/* Mobile Centered Infinite Stack Skema Card (Kiri & Kanan, Swipeable, Konten Tuntas) */}
        <div className="lg:hidden">
          <MobileInfiniteStack
            items={cms.licenseTiers}
            cardWidthClass="w-[80vw] max-w-[330px]"
            autoHeight
            renderCard={(tier) => {
              const Icon = licenseIconMap[tier.icon];
              return (
                <article className="h-full tactile-surface rounded-[1.75rem] border border-zinc-200/90 p-6 flex flex-col justify-between gap-4 shadow-[0_22px_50px_-22px_rgba(24,24,27,0.22)]">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-2xl bg-[#F4F4F2] border border-zinc-200/80 text-emerald-700 flex items-center justify-center">
                        <Icon className="w-5 h-5" strokeWidth={1.8} />
                      </div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800">
                        {tier.licenseName}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold tracking-[-0.025em] text-zinc-900 mb-1 leading-snug">
                      {tier.productType}
                    </h4>
                    <p className="text-xs font-semibold text-emerald-700 mb-2.5">
                      {tier.tagline}
                    </p>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {tier.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-zinc-100">
                    <ul className="space-y-2">
                      {tier.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-zinc-700 leading-relaxed"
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
            }}
          />
        </div>

        {/* Desktop 3-Column Grid (100% Untouched) */}
        <div className="hidden lg:grid grid-cols-1 lg:grid-cols-3 gap-5">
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

      {/* ==================== CTA CARD (RINGKAS DI MOBILE, UTUH DI DESKTOP) ==================== */}
      <section className="rounded-[1.75rem] sm:rounded-[2rem] bg-zinc-900 p-6 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8 shadow-[0_24px_60px_-20px_rgba(24,24,27,0.45)]">
        <div className="space-y-2.5 max-w-xl">
          <h3 className="text-xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight">
            Siap Merancang Sistem yang Mengikuti Cara Kerja Bisnis Anda?
          </h3>
          <p className="hidden md:block text-sm text-zinc-300 leading-relaxed">
            Ceritakan tantangan operasional Anda kepada tim konsultan dan
            engineer kami.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
          <a
            href={waOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Diskusi via WhatsApp</span>
          </a>
          <a
            href={emailConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Kirim Email</span>
          </a>
        </div>
      </section>
    </div>
  );
}
