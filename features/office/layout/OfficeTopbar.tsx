"use client";

import { ArrowUpRight, LogOut, Menu, RotateCcw } from "lucide-react";

interface OfficeTopbarProps {
  title: string;
  legalName: string;
  saving: boolean;
  loggingOut: boolean;
  onOpenMainSite: () => void;
  onOpenMobileNav: () => void;
  onReset: () => void;
  onLogout: () => void;
}

export default function OfficeTopbar({
  title,
  legalName,
  saving,
  loggingOut,
  onOpenMainSite,
  onOpenMobileNav,
  onReset,
  onLogout,
}: OfficeTopbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Buka menu navigasi"
          className="lg:hidden p-2 rounded-xl bg-[#F4F4F2] border border-zinc-200 text-zinc-800 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-zinc-900">
            {title}
          </h1>
          <p className="font-mono text-[10px] text-zinc-400">
            Helvetecha Office · {legalName}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onReset}
          disabled={saving}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:text-rose-700 text-xs font-semibold text-zinc-600 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default</span>
        </button>

        <button
          type="button"
          onClick={onOpenMainSite}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <span>Preview Live</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {loggingOut ? "Keluar..." : "Keluar"}
          </span>
        </button>
      </div>
    </header>
  );
}
