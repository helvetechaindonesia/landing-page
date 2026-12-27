"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  SlidersHorizontal,
  KeyRound,
  FlaskConical,
  Check,
  MessageCircle,
  Mail,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { type DigitalProduct, type SheetTab } from "@/lib/helvetecha-data";
import { useSiteCMS } from "@/components/cms/CMSProvider";
import { buildGmailUrl, buildWaUrl } from "@/lib/cms-types";
import { buildProductSubdomainUrl } from "@/lib/product-landing-content";

interface ProductsSheetProps {
  onNavigateTab: (tab: SheetTab) => void;
}

const licenseIconMap = {
  layers: Layers,
  sliders: SlidersHorizontal,
  key: KeyRound,
  flask: FlaskConical,
} as const;

interface StackVideoCardProps {
  product: DigitalProduct;
  offset: number;
  isActive: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onSelectCard: () => void;
}

function StackVideoCard({
  product,
  offset,
  isActive,
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
  onSelectCard,
}: StackVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Strictly play ONLY the active front card; pause & mute all inactive background cards so audio never collides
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
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser blocks unmuted autoplay on first switch, retry muted gracefully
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

  let translateX = 0;
  let scale = 1;
  let zIndex = 40;
  let brightness = 1;
  let pointerEvents: "auto" | "none" = "auto";

  if (offset === -1) {
    translateX = -420;
    scale = 0.94;
    zIndex = 50;
    brightness = 1;
    pointerEvents = "none";
  } else if (offset === 0) {
    translateX = 0;
    scale = 1;
    zIndex = 40;
    brightness = 1;
  } else if (offset === 1) {
    translateX = 115;
    scale = 0.92;
    zIndex = 30;
    brightness = 0.92;
  } else if (offset === 2) {
    translateX = 220;
    scale = 0.84;
    zIndex = 20;
    brightness = 0.84;
  } else if (offset === 3) {
    translateX = 315;
    scale = 0.76;
    zIndex = 10;
    brightness = 0.76;
  } else {
    translateX = 400;
    scale = 0.68;
    zIndex = 5;
    brightness = 0.7;
    pointerEvents = "none";
  }

  return (
    <div
      role="button"
      tabIndex={offset >= 0 && offset <= 3 ? 0 : -1}
      onClick={() => {
        if (isActive) onTogglePlay();
        else if (offset > 0) onSelectCard();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (isActive) onTogglePlay();
          else if (offset > 0) onSelectCard();
        }
      }}
      aria-label={
        isActive
          ? isPlaying
            ? `Jeda video ${product.title}`
            : `Putar video ${product.title}`
          : `Pilih produk ${product.title}`
      }
      className="group/card will-change-transform absolute inset-0 rounded-[2rem] overflow-hidden bg-zinc-950 border border-zinc-900/15 shadow-[0_28px_60px_-20px_rgba(15,23,42,0.42)] cursor-pointer transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        transform: `translate3d(${translateX}px, 0, 0) scale(${scale})`,
        zIndex,
        filter: `brightness(${brightness})`,
        transformOrigin: "left center",
        pointerEvents,
      }}
    >
      {/* Full-Bleed 9:16 Product Video — Only Active Front Card Plays */}
      <video
        ref={videoRef}
        src={product.video}
        poster={product.poster}
        loop
        muted={!isActive || isMuted}
        playsInline
        preload={isActive ? "auto" : "metadata"}
        className="w-full h-full object-cover select-none pointer-events-none"
      />

      {/* Minimal Center Play Indicator Only When Active Video Is Paused */}
      {isActive && !isPlaying && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-zinc-950/20">
          <div className="w-16 h-16 rounded-full bg-white/92 text-zinc-900 flex items-center justify-center shadow-xl">
            <Play className="w-7 h-7 fill-current ml-1" />
          </div>
        </div>
      )}

      {/* Minimal Floating Play/Pause & Audio Controls (Active Front Card Only, Zero Text) */}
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
    <div className="space-y-16 sm:space-y-20">
      {/* SECTION 1 — WIREFRAME SPLIT: Wider Left Content + Seamless Banner | Right Pure 9:16 Video Card Stack */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-center min-h-[620px]">
        {/* LEFT COLUMN: Seamless Device Mockup Banner + Judul + Subjudul + Keterangan + Tombol */}
        <div className="lg:col-span-8 flex flex-col items-start text-left space-y-5 lg:pr-4">
          {/* 1. Area Foto Sampul — Seamless Transparent Device Mockup (Zero Box/Border) */}
          <div className="relative w-full max-w-[660px] xl:max-w-[740px] aspect-[16/9] flex items-center justify-start">
            <Image
              key={activeProduct.id}
              src={activeProduct.image}
              alt={`Tampilan perangkat ${activeProduct.title}`}
              fill
              priority
              unoptimized={activeProduct.image.startsWith("/uploads/")}
              sizes="(max-width: 1024px) 100vw, 740px"
              className="object-contain object-left select-none pointer-events-none"
            />
          </div>

          {/* 2. Judul Produk & 3. Subjudul */}
          <div className="space-y-1.5 pt-1">
            <h2 className="text-3xl sm:text-4xl xl:text-5xl font-bold tracking-[-0.035em] text-zinc-900 leading-tight">
              {activeProduct.title}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-emerald-700">
              {activeProduct.subtitle}
            </p>
          </div>

          {/* 4. Keterangan */}
          <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed max-w-3xl">
            {activeProduct.description}
          </p>

          {/* 5. Tombol CTA ("Lihat Produk" -> Subdomain Landing Page Produk) + Stack Navigation Controls */}
          <div className="pt-2 flex flex-wrap items-center gap-3 w-full">
            <button
              type="button"
              onClick={handleOpenProductPage}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-200 shadow-[0_14px_30px_-14px_rgba(24,24,27,0.5)] cursor-pointer"
            >
              <span>Lihat Produk</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 ml-auto sm:ml-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Produk sebelumnya"
                className="w-10 h-10 rounded-full bg-white border border-zinc-200 hover:border-emerald-500 hover:text-emerald-700 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Produk berikutnya"
                className="w-10 h-10 rounded-full bg-white border border-zinc-200 hover:border-emerald-500 hover:text-emerald-700 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Pure 9:16 (1080x1920) Infinite Video Card Stack (Only Front Card Plays) */}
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
                <StackVideoCard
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

      {/* SECTION 2 — 3 JENIS PRODUK & LISENSI HELVETECHA (ORDO, PRIME, APEX) */}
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

      {/* SECTION 3 — CLOSING EXECUTIVE CONSULTATION CALLOUT (SOLID COLORS) */}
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

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={waOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Diskusi via WhatsApp</span>
          </a>
          <a
            href={emailConsultUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Kirim Email</span>
          </a>
        </div>
      </section>
    </div>
  );
}
