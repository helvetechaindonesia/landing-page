"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { X } from "lucide-react";
import { NAV_ITEMS } from "@/domain/defaults";
import type { SheetTab } from "@/domain/types";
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
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  const displayTab = activeTab ?? closingTab;
  const isMounted = Boolean(displayTab);

  const triggerAnimatedClose = useCallback(() => {
    if (isClosingRef.current || !displayTab) return;
    isClosingRef.current = true;
    setClosingTab(displayTab);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !panelRef.current) {
      isClosingRef.current = false;
      setClosingTab(null);
      onClose();
      return;
    }

    gsap.to(panelRef.current, {
      yPercent: 100,
      duration: 0.36,
      ease: "power2.in",
      force3D: true,
      onComplete: () => {
        isClosingRef.current = false;
        setClosingTab(null);
        onClose();
      },
    });
  }, [displayTab, onClose]);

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
    if (!isMounted || !activeTab) return;
    isClosingRef.current = false;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { yPercent: prefersReducedMotion ? 0 : 100, force3D: true },
          {
            yPercent: 0,
            duration: prefersReducedMotion ? 0.01 : 0.52,
            ease: "power3.out",
            force3D: true,
          }
        );
      }
    });

    return () => ctx.revert();
    // Only trigger rise animation when sheet transitions from unmounted -> mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMounted]);

  useEffect(() => {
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
      className="fixed inset-0 z-50 bg-zinc-950/32 flex items-end justify-center pt-2 sm:pt-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) triggerAnimatedClose();
      }}
    >
      <div
        ref={panelRef}
        className="will-change-transform relative w-full h-full bg-[#F7F7F5] rounded-t-[1.75rem] sm:rounded-t-[2.75rem] border-t border-x border-white/80 shadow-[0_-24px_80px_-16px_rgba(24,24,27,0.28)] flex flex-col overflow-hidden"
      >
        <div className="shrink-0 bg-white/95 pt-2.5 pb-1 flex justify-center">
          <div className="w-11 h-1 rounded-full bg-zinc-300/80" />
        </div>

        <header className="shrink-0 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-8 lg:px-12 py-2.5 sm:py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              displayTab === "about"
                ? triggerAnimatedClose()
                : onSwitchTab("about")
            }
            aria-label="Tentang Helvetecha"
            className="text-lg sm:text-xl font-bold tracking-tighter text-zinc-900 hover:opacity-80 transition-opacity cursor-pointer shrink-0"
          >
            {cms.brand.wordmarkPrefix}
            <span className="text-emerald-600">{cms.brand.wordmarkAccent}</span>.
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

        <div className="md:hidden shrink-0 bg-white/92 backdrop-blur-md border-b border-zinc-200/80 px-3.5 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === displayTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSwitchTab(item.id)}
                className={`px-3.5 py-2 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-zinc-900 text-white"
                    : "bg-[#F2F2F0] text-zinc-600 border border-zinc-200/80"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overflow-x-hidden editorial-scroll"
        >
          <div className="max-w-[1380px] mx-auto px-4 sm:px-10 lg:px-12 py-6 sm:py-12 pb-16 pwa-safe-bottom">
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
