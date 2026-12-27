"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NAV_ITEMS, type SheetTab } from "@/lib/helvetecha-data";
import { useSiteCMS } from "@/components/cms/CMSProvider";
import ConsultMenu from "@/components/editorial/ConsultMenu";
import EditorialSheet from "@/components/editorial/EditorialSheet";
import ProductsSheet from "@/components/editorial/ProductsSheet";
import OrderingSheet from "@/components/editorial/OrderingSheet";
import PolicySheet from "@/components/editorial/PolicySheet";
import DocumentationSheet from "@/components/editorial/DocumentationSheet";
import AboutSheet from "@/components/editorial/AboutSheet";

export default function Home() {
  const { cms } = useSiteCMS();
  const [activeSheet, setActiveSheet] = useState<SheetTab | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    setMobileMenuOpen(false);
    setActiveSheet(tab);
  };

  return (
    <main
      ref={pageRef}
      className="relative w-full min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col text-zinc-900 overflow-x-hidden"
    >
      {/* Top Navbar Shell */}
      <div className="w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 shrink-0 relative z-30">
        <header
          data-reveal="header"
          className="ref-header h-16 lg:h-[4.5rem] grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-4"
        >
          {/* Left: Logo (Clicking opens About Us) */}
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

          {/* Center: 4 Navigation Links */}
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

          {/* Right: Morphing Konsultasi Extend Menu + Mobile Menu Trigger */}
          <div className="flex items-center justify-end gap-2.5">
            <ConsultMenu />

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-full bg-white/80 border border-zinc-300/80 text-zinc-800 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi Mobile"
            className="md:hidden mb-3 p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-zinc-200/90 shadow-lg flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openTab(item.id)}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-800 hover:bg-emerald-50 hover:text-emerald-800 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Main Centered Editorial Stage — Copy + CTA locked in place; Larger Hero Photo layered cleanly underneath */}
      <section className="flex-1 flex flex-col items-center justify-start min-h-0 w-full text-center relative">
        {/* High-Craft Editorial Typography + 2-Line Subtitle + Enlarged CTA */}
        <div className="ref-copy-block relative z-20 w-full max-w-4xl mx-auto px-5 sm:px-8 pt-10 sm:pt-12 lg:pt-[7vh] xl:pt-[8.5vh] flex flex-col items-center shrink-0">
          <h1
            data-reveal="copy"
            className="flex flex-col items-center text-zinc-900 mb-3 lg:mb-3.5"
          >
            <span className="text-[clamp(1.05rem,min(1.85vw,2.55vh),1.7rem)] font-light tracking-[-0.015em] text-zinc-500 leading-snug">
              {cms.hero.headlineSetupPrefix}{" "}
              <span className="font-medium text-zinc-800">
                {cms.hero.headlineSetupHighlight}
              </span>
            </span>
            <span className="mt-1 text-[clamp(2.35rem,min(4.5vw,6.4vh),4.55rem)] leading-[1.02] tracking-[-0.04em]">
              <span className="font-bold text-zinc-900">
                {cms.hero.headlineActionPrefix}{" "}
              </span>
              <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600">
                {cms.hero.headlineActionHighlight}
              </span>
            </span>
          </h1>

          {/* Strictly 2-line balanced subtitle on desktop */}
          <p
            data-reveal="copy"
            className="text-xs sm:text-sm lg:text-[14.5px] text-zinc-500 leading-relaxed max-w-[740px] text-balance font-normal"
          >
            {cms.hero.subtitle}
          </p>

          {/* Enlarged & Elevated Lihat Produk CTA */}
          <div data-reveal="cta" className="mt-5 lg:mt-6">
            <button
              type="button"
              onClick={() => openTab("produk")}
              className="group inline-flex items-center gap-2.5 px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-sm sm:text-[15px] font-semibold tracking-wide transition-all duration-300 shadow-[0_16px_36px_-14px_rgba(24,24,27,0.55)] hover:shadow-[0_18px_38px_-12px_rgba(5,150,105,0.48)] hover:-translate-y-0.5 cursor-pointer"
            >
              <span>{cms.hero.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Larger Static Transparent Hero Photo Anchored Flush to Bottom Edge */}
        <div
          data-reveal="photo"
          className="relative lg:absolute lg:inset-x-0 lg:bottom-0 z-10 w-full mt-auto flex items-end justify-center pointer-events-none"
        >
          <div className="relative w-[104vw] sm:w-[92vw] lg:w-[min(78vw,1100px)] h-[300px] sm:h-[380px] lg:h-[58vh] lg:max-h-[600px] flex items-end justify-center -mb-1">
            <Image
              src={cms.hero.heroImage}
              alt="Perancangan sistem digital khusus dengan presisi tinggi oleh Helvetecha"
              fill
              priority
              unoptimized={cms.hero.heroImage.startsWith("/uploads/")}
              sizes="(max-width: 768px) 104vw, (max-width: 1440px) 80vw, 1100px"
              className="object-contain object-bottom select-none pointer-events-none"
            />
          </div>
        </div>
      </section>

      {/* Bottom-Right Copyright Stamp on Public Landing Page */}
      <footer className="relative lg:absolute lg:bottom-4 lg:right-8 xl:right-12 z-20 px-5 sm:px-8 lg:px-0 py-3 lg:py-0 text-right pointer-events-auto">
        <span className="text-[11px] text-zinc-500/90">
          © {new Date().getFullYear()} {cms.brand.legalName}.
        </span>
      </footer>

      {/* GROUNDED BOTTOM-UP RISING SHEET OVERLAY */}
      <EditorialSheet
        activeTab={activeSheet}
        onSwitchTab={setActiveSheet}
        onClose={() => setActiveSheet(null)}
      >
        {activeSheet === "produk" && (
          <ProductsSheet onNavigateTab={setActiveSheet} />
        )}
        {activeSheet === "partnership" && <OrderingSheet />}
        {activeSheet === "kebijakan" && <PolicySheet />}
        {activeSheet === "dokumentasi" && <DocumentationSheet />}
        {activeSheet === "about" && <AboutSheet onNavigateTab={setActiveSheet} />}
      </EditorialSheet>
    </main>
  );
}
