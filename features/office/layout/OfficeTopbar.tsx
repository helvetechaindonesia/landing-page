"use client";

import Image from "next/image";
import { ArrowUpRight, LogOut, RotateCcw } from "lucide-react";

interface OfficeTopbarProps {
  title: string;
  legalName: string;
  wordmarkPrefix: string;
  wordmarkAccent: string;
  activeUserName: string;
  activeAvatarUrl?: string;
  saving: boolean;
  loggingOut: boolean;
  onOpenMainSite: () => void;
  onSelectProfile: () => void;
  onReset: () => void;
  onLogout: () => void;
}

export default function OfficeTopbar({
  title,
  legalName,
  wordmarkPrefix,
  wordmarkAccent,
  activeUserName,
  activeAvatarUrl,
  saving,
  loggingOut,
  onOpenMainSite,
  onSelectProfile,
  onReset,
  onLogout,
}: OfficeTopbarProps) {
  const initials = (activeUserName || "HV")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-xl border-b border-zinc-200/80 px-4 sm:px-8 py-3 sm:py-3.5 pwa-safe-top flex items-center justify-between gap-3">
      {/* Left: Mobile PWA App Header / Desktop Page Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="lg:hidden flex items-center gap-2 shrink-0">
          <span className="text-lg font-bold tracking-tighter text-zinc-900">
            {wordmarkPrefix}
            <span className="text-emerald-600">{wordmarkAccent}</span>.
          </span>
          <span className="text-zinc-300 font-light">/</span>
        </div>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-lg font-bold tracking-[-0.02em] text-zinc-900 truncate">
            {title}
          </h1>
          <p className="hidden sm:block font-mono text-[10px] text-zinc-400 truncate">
            Helvetecha Office · {legalName}
          </p>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onReset}
          disabled={saving}
          className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:text-rose-700 text-xs font-semibold text-zinc-600 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default</span>
        </button>

        <button
          type="button"
          onClick={onOpenMainSite}
          aria-label="Buka Situs Utama"
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[38px] rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <span className="hidden sm:inline">Preview Live</span>
          <span className="sm:hidden">Situs</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        {/* Mobile quick avatar shortcut to Profile */}
        <button
          type="button"
          onClick={onSelectProfile}
          aria-label="Buka Profil"
          className="lg:hidden relative w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-[11px] flex items-center justify-center overflow-hidden border border-zinc-200 cursor-pointer shrink-0"
        >
          {activeAvatarUrl ? (
            <Image
              key={activeAvatarUrl}
              src={activeAvatarUrl}
              alt={activeUserName}
              fill
              unoptimized
              sizes="36px"
              className="object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </button>

        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          aria-label="Keluar dari Helvetecha Office"
          className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
        </button>
      </div>
    </header>
  );
}
