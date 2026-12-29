"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { NAV_ITEMS } from "@/domain/defaults";
import type { SheetTab } from "@/domain/types";
import BrandLogo from "@/features/shared/BrandLogo";
import { useSiteCMS } from "@/state/cms-context";

interface EditorialSheetProps {
  activeTab: SheetTab | null;
  onSwitchTab: (tab: SheetTab) => void;
  onClose: () => void;
  children: React.ReactNode;
}

export default function EditorialSheet({
  activeTab,
  onSwitchTab,
  onClose,
  children,
}: EditorialSheetProps) {
  const { cms } = useSiteCMS();
  const [closingTab, setClosingTab] = useState<SheetTab | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  const displayTab = activeTab ?? closingTab;
  const isMounted = Boolean(displayTab);
  const isClosing = Boolean(closingTab && !activeTab);

  const triggerAnimatedClose = useCallback(() => {
    if (isClosingRef.current || !displayTab) return;
    isClosingRef.current = true;
    setClosingTab(displayTab);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      isClosingRef.current = false;
      setClosingTab(null);
      onClose();
      return;
    }

    closeTimerRef.current = window.setTimeout(() => {
      isClosingRef.current = false;
      setClosingTab(null);
      onClose();
    }, 340);
  }, [displayTab, onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerAnimatedClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMounted, triggerAnimatedClose]);

  useEffect(() => {
    if (activeTab) {
      isClosingRef.current = false;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    }
    if (scrollRef.current && activeTab) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeTab]);

  if (!displayTab) return null;

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Halaman ${displayTab}`}
      className="fixed inset-0 z-50 bg-zinc-950/28 flex items-end justify-center pt-3 sm:pt-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) triggerAnimatedClose();
      }}
    >
      <div
        className={`will-change-transform relative w-full h-full bg-[#F7F7F5] rounded-t-[2rem] sm:rounded-t-[2.75rem] border-t border-x border-white/80 shadow-[0_-24px_80px_-16px_rgba(24,24,27,0.28)] flex flex-col overflow-hidden ${
          isClosing ? "hv-sheet-down" : "hv-sheet-up"
        }`}
      >
        <div className="shrink-0 bg-white/95 pt-2.5 pb-1 flex justify-center">
          <div className="w-11 h-1 rounded-full bg-zinc-300/80" />
        </div>

        <header className="shrink-0 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 px-5 sm:px-8 lg:px-12 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              displayTab === "about"
                ? triggerAnimatedClose()
                : onSwitchTab("about")
            }
            aria-label="Tentang Helvetecha"
            className="hover:opacity-80 transition-opacity cursor-pointer shrink-0 flex items-center"
          >
            <BrandLogo brand={cms.brand} size="sm" />
          </button>

          <nav
            aria-label="Navigasi menu utama"
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[#F2F2F0] border border-zinc-200/90"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === displayTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSwitchTab(item.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-white text-zinc-900 shadow-xs border border-zinc-200/90"
                      : "text-zinc-500 hover:text-zinc-900 border border-transparent"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={triggerAnimatedClose}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-zinc-200 bg-white hover:border-emerald-500/50 hover:bg-emerald-50/60 text-xs font-semibold text-zinc-700 hover:text-emerald-800 transition-all cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>Kembali</span>
            <span className="hidden sm:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
              ESC
            </span>
          </button>
        </header>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overflow-x-hidden editorial-scroll"
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 py-6 sm:py-12 pb-28 md:pb-16">
            {children}

            <footer className="mt-14 pt-6 border-t border-zinc-200/80 text-right">
              <span className="text-[11px] text-zinc-500">
                © {new Date().getFullYear()} {cms.brand.legalName}. Seluruh hak
                cipta dilindungi.
              </span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
