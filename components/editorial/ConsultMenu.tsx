"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { useSiteCMS } from "@/components/cms/CMSProvider";
import { buildGmailUrl, buildWaUrl } from "@/lib/cms-types";

export default function ConsultMenu() {
  const { cms } = useSiteCMS();
  const waUrl = buildWaUrl(cms.brand.waNumber, cms.brand.waConsultTemplate);
  const emailUrl = buildGmailUrl(
    cms.brand.emailAddress,
    cms.brand.emailConsultSubject,
    cms.brand.emailConsultBody
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);

  const openMenu = () => {
    setIsMounted(true);
    setIsOpen(true);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  const toggleMenu = () => {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  // Close on outside click or ESC
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Slow, visible scale-up bounce animation via GSAP
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu || !isMounted) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (isOpen) {
      gsap.killTweensOf(menu);
      gsap.fromTo(
        menu,
        {
          scale: prefersReducedMotion ? 1 : 0.2,
          y: prefersReducedMotion ? 0 : -6,
          transformOrigin: "top right",
          force3D: true,
        },
        {
          scale: 1,
          y: 0,
          duration: prefersReducedMotion ? 0.01 : 0.44,
          ease: "back.out(1.45)",
          force3D: true,
        }
      );
    } else {
      gsap.killTweensOf(menu);
      gsap.to(menu, {
        scale: prefersReducedMotion ? 1 : 0.2,
        y: prefersReducedMotion ? 0 : -4,
        transformOrigin: "top right",
        duration: prefersReducedMotion ? 0.01 : 0.22,
        ease: "power2.in",
        force3D: true,
        onComplete: () => setIsMounted(false),
      });
    }
  }, [isOpen, isMounted]);

  return (
    <div ref={containerRef} className="relative flex items-center justify-end">
      {/* Morphing Konsultasi Pill <-> Perfect Brand-Emerald Circle with Message Icon */}
      <button
        type="button"
        onClick={toggleMenu}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={isOpen ? "Tutup menu konsultasi" : "Buka menu konsultasi"}
        className={`relative inline-flex items-center justify-center rounded-full cursor-pointer transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
          isOpen
            ? "w-10 h-10 sm:w-11 sm:h-11 px-0 bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_10px_24px_-8px_rgba(5,150,105,0.65)]"
            : "h-10 sm:h-11 px-4 sm:px-5 bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-[13px] font-semibold shadow-[0_10px_24px_-12px_rgba(24,24,27,0.55)]"
        }`}
      >
        {isOpen ? (
          <MessageCircle className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2} />
        ) : (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span>Konsultasi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      {/* Extend Menu with Slow Scale-Up Bounce */}
      {isMounted && (
        <div
          ref={menuRef}
          role="menu"
          className="will-change-transform absolute top-[calc(100%+0.75rem)] right-0 z-50 w-64 rounded-[1.5rem] bg-white border border-zinc-200 p-2 shadow-[0_24px_60px_-16px_rgba(24,24,27,0.22),0_4px_14px_-4px_rgba(5,150,105,0.12)]"
        >
          <div className="px-3 pt-2 pb-2 border-b border-zinc-100 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
              Mulai Diskusi
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </div>

          <div ref={itemsRef} className="pt-1.5 space-y-1">
            {/* Option 1: WhatsApp */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={closeMenu}
              className="group flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-emerald-50/80 transition-colors duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-4 h-4" strokeWidth={2} />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors">
                    WhatsApp
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Respon cepat via chat
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </a>

            {/* Option 2: Email */}
            <a
              href={emailUrl}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              onClick={closeMenu}
              className="group flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-zinc-100/80 transition-colors duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center shadow-xs shrink-0 group-hover:bg-emerald-700 group-hover:scale-105 transition-all">
                  <Mail className="w-4 h-4" strokeWidth={2} />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors">
                    Email
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {cms.brand.emailAddress}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
