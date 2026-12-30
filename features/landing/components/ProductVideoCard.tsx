"use client";

import { useEffect, useRef } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { DigitalProduct } from "@/domain/types";

interface ProductVideoCardProps {
  product: DigitalProduct;
  offset: number;
  isActive: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onSelectCard: () => void;
}

export default function ProductVideoCard({
  product,
  offset,
  isActive,
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
  onSelectCard,
}: ProductVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Strictly play ONLY the active front card; pause & mute all background cards so audio never collides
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
