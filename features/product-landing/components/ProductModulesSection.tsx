"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { DigitalProduct, ProductLandingCMS } from "@/domain/types";

interface ProductModulesSectionProps {
  product: DigitalProduct;
  profile: ProductLandingCMS;
}

const CAPS_PER_PAGE = 6;

export default function ProductModulesSection({
  product,
  profile,
}: ProductModulesSectionProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [capPage, setCapPage] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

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
  }, [isPlaying, isMuted, product.video]);

  const totalCapPages = Math.max(
    1,
    Math.ceil(profile.capabilities.length / CAPS_PER_PAGE)
  );
  const safeCapPage = Math.min(capPage, totalCapPages - 1);
  const visibleCapabilities = profile.capabilities.slice(
    safeCapPage * CAPS_PER_PAGE,
    (safeCapPage + 1) * CAPS_PER_PAGE
  );

  return (
    <section
      id="kapabilitas"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-center lg:items-stretch pt-12 border-t border-zinc-200/90 scroll-mt-24"
    >
      <div className="lg:col-span-4 flex justify-center lg:block">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsPlaying((p) => !p)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsPlaying((p) => !p);
            }
          }}
          aria-label={
            isPlaying
              ? `Jeda preview ${product.title}`
              : `Putar preview ${product.title}`
          }
          className="relative w-[280px] sm:w-[320px] lg:w-full aspect-[9/16] rounded-[2rem] overflow-hidden bg-zinc-950 border border-zinc-900/15 shadow-[0_28px_60px_-20px_rgba(15,23,42,0.38)] cursor-pointer"
        >
          <video
            key={product.video}
            ref={videoRef}
            src={product.video}
            poster={product.poster || undefined}
            loop
            muted={isMuted}
            playsInline
            preload={product.poster ? "none" : "metadata"}
            className="w-full h-full object-cover select-none pointer-events-none"
          />

          {!isPlaying && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-zinc-950/20">
              <div className="w-16 h-16 rounded-full bg-white/92 text-zinc-900 flex items-center justify-center shadow-xl">
                <Play className="w-7 h-7 fill-current ml-1" />
              </div>
            </div>
          )}

          <div
            className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Jeda video" : "Putar video"}
              className="w-10 h-10 rounded-full bg-zinc-950/75 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? "Aktifkan suara" : "Bisukan suara"}
              className="w-10 h-10 rounded-full bg-zinc-950/75 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 lg:h-full rounded-[2rem] bg-white border border-zinc-200/90 p-6 sm:p-7 shadow-[0_12px_32px_-20px_rgba(24,24,27,0.08)] flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 shrink-0">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-900">
              {profile.capabilitiesTitle}
            </h2>
            {totalCapPages > 1 && (
              <p className="font-mono text-[11px] text-zinc-400">
                Halaman {String(safeCapPage + 1).padStart(2, "0")} dari{" "}
                {String(totalCapPages).padStart(2, "0")} ·{" "}
                {profile.capabilities.length} Modul
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={safeCapPage === 0}
              onClick={() => setCapPage((p) => Math.max(0, p - 1))}
              aria-label="Halaman modul sebelumnya"
              className="w-10 h-10 rounded-full bg-[#F7F7F5] border border-zinc-200/90 hover:border-zinc-900 hover:bg-white disabled:opacity-35 disabled:hover:border-zinc-200/90 text-zinc-800 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safeCapPage >= totalCapPages - 1}
              onClick={() =>
                setCapPage((p) => Math.min(totalCapPages - 1, p + 1))
              }
              aria-label="Halaman modul berikutnya"
              className="w-10 h-10 rounded-full bg-[#F7F7F5] border border-zinc-200/90 hover:border-zinc-900 hover:bg-white disabled:opacity-35 disabled:hover:border-zinc-200/90 text-zinc-800 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-3.5">
          {visibleCapabilities.map((cap) => (
            <article
              key={`${cap.code}-${cap.title}`}
              className="rounded-[1.25rem] bg-[#F7F7F5] border border-zinc-200/80 p-5 flex flex-col justify-center gap-2"
            >
              <span className="font-mono text-xs font-bold text-emerald-700">
                {cap.code}
              </span>
              <h3 className="text-base font-bold tracking-[-0.02em] text-zinc-900 leading-snug">
                {cap.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
                {cap.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
