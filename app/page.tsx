"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "@/domain/defaults";
import type { SheetTab } from "@/domain/types";
import AboutSheet from "@/features/landing/components/AboutSheet";
import ConsultMenu from "@/features/landing/components/ConsultMenu";
import DocumentationSheet from "@/features/landing/components/DocumentationSheet";
import EditorialSheet from "@/features/landing/components/EditorialSheet";
import MobileBottomNav from "@/features/landing/components/MobileBottomNav";
import PartnershipSheet from "@/features/landing/components/PartnershipSheet";
import PolicySheet from "@/features/landing/components/PolicySheet";
import ProductsSheet from "@/features/landing/components/ProductsSheet";
import { useSiteCMS } from "@/state/cms-context";

export default function Home() {
  const { cms } = useSiteCMS();
  const [activeSheet, setActiveSheet] = useState<SheetTab | null>(null);
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-reveal='header']",
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }
      );
      gsap.fromTo(
        "[data-reveal='copy']",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.06,
        }
      );
      gsap.fromTo(
        "[data-reveal='cta']",
        { y: 12 },
        {
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          delay: 0.16,
        }
      );
      gsap.fromTo(
        "[data-reveal='photo']",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power3.out",
          delay: 0.2,
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const openTab = (tab: SheetTab) => {
    setActiveSheet(tab);
  };

  return (
    <main
      ref={pageRef}
      className="relative w-full h-dvh overflow-hidden flex flex-col text-zinc-900"
    >
      <div className="w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 shrink-0 relative z-30">
        <header
          data-reveal="header"
          className="ref-header h-16 lg:h-[4.5rem] grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-4"
        >
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => openTab("about")}
              aria-label="Tentang Helvetecha"
              className="text-xl sm:text-2xl font-bold tracking-tighter text-zinc-900 hover:opacity-80 transition-opacity cursor-pointer"
            >
              {cms.brand.wordmarkPrefix}
              <span className="text-emerald-600">{cms.brand.wordmarkAccent}</span>.
            </button>
          </div>

          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-1 lg:gap-2 px-2 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-zinc-900/[0.07] shadow-[0_4px_20px_-10px_rgba(24,24,27,0.12)]"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openTab(item.id)}
                className="px-3.5 lg:px-4 py-1.5 rounded-full text-xs lg:text-[13px] font-medium text-zinc-700 hover:text-zinc-950 hover:bg-white transition-all duration-200 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2.5">
            <ConsultMenu />
          </div>
        </header>
      </div>

      <section className="flex-1 flex flex-col items-center justify-start min-h-0 w-full text-center relative pb-[70px] md:pb-0">
        <div className="ref-copy-block relative z-20 w-full max-w-[330px] sm:max-w-4xl mx-auto px-4 sm:px-8 pt-[6.5vh] sm:pt-12 lg:pt-[7vh] xl:pt-[8.5vh] flex flex-col items-center shrink-0">
          <h1
            data-reveal="copy"
            className="flex flex-col items-center text-zinc-900 mb-2.5 sm:mb-3 lg:mb-3.5"
          >
            <span className="whitespace-nowrap text-[clamp(0.75rem,3.6vw,0.95rem)] sm:text-[clamp(1.05rem,min(1.85vw,2.55vh),1.7rem)] font-light tracking-[-0.015em] text-zinc-500 leading-snug">
              {cms.hero.headlineSetupPrefix}{" "}
              <span className="font-medium text-zinc-800">
                {cms.hero.headlineSetupHighlight}
              </span>
            </span>
            <span className="mt-1 whitespace-nowrap text-[clamp(1.42rem,6.6vw,1.9rem)] sm:text-[clamp(2.35rem,min(4.5vw,6.4vh),4.55rem)] leading-[1.02] tracking-[-0.04em]">
              <span className="font-bold text-zinc-900">
                {cms.hero.headlineActionPrefix}{" "}
              </span>
              <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600">
                {cms.hero.headlineActionHighlight}
              </span>
            </span>
          </h1>

          <p
            data-reveal="copy"
            className="text-[11px] sm:text-sm lg:text-[14.5px] text-zinc-500 leading-relaxed max-w-[290px] sm:max-w-[740px] text-balance font-normal"
          >
            {cms.hero.subtitle}
          </p>

          <div data-reveal="cta" className="mt-4 sm:mt-5 lg:mt-6">
            <button
              type="button"
              onClick={() => openTab("produk")}
              className="group inline-flex items-center gap-2.5 px-7 sm:px-9 py-3 sm:py-4 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-[13px] sm:text-[15px] font-semibold tracking-wide transition-all duration-300 shadow-[0_16px_36px_-14px_rgba(24,24,27,0.55)] hover:shadow-[0_18px_38px_-12px_rgba(5,150,105,0.48)] hover:-translate-y-0.5 cursor-pointer"
            >
              <span>{cms.hero.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div
          data-reveal="photo"
          className="absolute inset-x-0 bottom-[62px] md:relative md:bottom-auto lg:absolute lg:inset-x-0 lg:bottom-0 z-10 w-full mt-0 md:mt-2 lg:mt-auto flex items-end justify-center pointer-events-none overflow-hidden lg:overflow-visible"
        >
          <div className="relative w-[245vw] h-[62vh] min-h-[380px] max-h-[560px] md:w-[92vw] md:h-[380px] md:min-h-0 md:max-h-none lg:w-[min(78vw,1100px)] lg:h-[58vh] lg:max-h-[600px] shrink-0 flex items-end justify-center -mb-1">
            <Image
              src={cms.hero.heroImage}
              alt="Perancangan sistem digital khusus dengan presisi tinggi oleh Helvetecha"
              fill
              priority
              unoptimized={cms.hero.heroImage.startsWith("/uploads/")}
              sizes="(max-width: 768px) 245vw, (max-width: 1440px) 80vw, 1100px"
              className="object-contain object-bottom select-none pointer-events-none"
            />
          </div>
        </div>
      </section>

      <footer className="hidden md:block relative lg:absolute lg:bottom-4 lg:right-8 xl:right-12 z-20 px-5 sm:px-8 lg:px-0 py-3 lg:py-0 text-right pointer-events-auto">
        <span className="text-[11px] text-zinc-500/90">
          © {new Date().getFullYear()} {cms.brand.legalName}.
        </span>
      </footer>

      <MobileBottomNav activeTab={activeSheet} onSelectTab={openTab} />

      <EditorialSheet
        activeTab={activeSheet}
        onSwitchTab={setActiveSheet}
        onClose={() => setActiveSheet(null)}
      >
        {activeSheet === "produk" && (
          <ProductsSheet onNavigateTab={setActiveSheet} />
        )}
        {activeSheet === "partnership" && <PartnershipSheet />}
        {activeSheet === "kebijakan" && <PolicySheet />}
        {activeSheet === "dokumentasi" && <DocumentationSheet />}
        {activeSheet === "about" && <AboutSheet onNavigateTab={setActiveSheet} />}
      </EditorialSheet>
    </main>
  );
}
