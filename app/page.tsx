"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "@/domain/defaults";
import type { SheetTab } from "@/domain/types";
import ConsultMenu from "@/features/landing/components/ConsultMenu";
import MobileBottomNav from "@/features/landing/components/MobileBottomNav";
import BrandLogo from "@/features/shared/BrandLogo";
import { buildProductCanonicalUrl } from "@/services/seo.service";
import { useSiteCMS } from "@/state/cms-context";

const EditorialSheet = dynamic(
  () => import("@/features/landing/components/EditorialSheet"),
  { ssr: false }
);
const ProductsSheet = dynamic(
  () => import("@/features/landing/components/ProductsSheet"),
  { ssr: false }
);
const PartnershipSheet = dynamic(
  () => import("@/features/landing/components/PartnershipSheet"),
  { ssr: false }
);
const PolicySheet = dynamic(
  () => import("@/features/landing/components/PolicySheet"),
  { ssr: false }
);
const DocumentationSheet = dynamic(
  () => import("@/features/landing/components/DocumentationSheet"),
  { ssr: false }
);
const AboutSheet = dynamic(
  () => import("@/features/landing/components/AboutSheet"),
  { ssr: false }
);

export default function Home() {
  const { cms, ensureFullCms } = useSiteCMS();
  const [activeSheet, setActiveSheet] = useState<SheetTab | null>(null);
  const [hasOpenedSheet, setHasOpenedSheet] = useState(false);

  const prefetchTab = (tab: SheetTab) => {
    void ensureFullCms();
    void import("@/features/landing/components/EditorialSheet");
    if (tab === "produk") void import("@/features/landing/components/ProductsSheet");
    else if (tab === "partnership") void import("@/features/landing/components/PartnershipSheet");
    else if (tab === "kebijakan") void import("@/features/landing/components/PolicySheet");
    else if (tab === "dokumentasi") void import("@/features/landing/components/DocumentationSheet");
    else if (tab === "about") void import("@/features/landing/components/AboutSheet");
  };

  const openTab = (tab: SheetTab) => {
    void ensureFullCms();
    setHasOpenedSheet(true);
    setActiveSheet(tab);
  };

  return (
    <main className="relative w-full h-dvh overflow-hidden flex flex-col text-zinc-900">
      <div className="w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 shrink-0 relative z-30">
        <header className="hv-reveal-header ref-header h-16 lg:h-[4.5rem] grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => openTab("about")}
              onMouseEnter={() => prefetchTab("about")}
              aria-label="Tentang Helvetecha"
              className="hover:opacity-80 transition-opacity cursor-pointer flex items-center"
            >
              <BrandLogo brand={cms.brand} size="md" />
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
                onMouseEnter={() => prefetchTab(item.id)}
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
          <h1 className="hv-reveal-copy-1 flex flex-col items-center text-zinc-900 mb-2.5 sm:mb-3 lg:mb-3.5">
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

          <p className="hv-reveal-copy-2 text-[11px] sm:text-sm lg:text-[14.5px] text-zinc-500 leading-relaxed max-w-[290px] sm:max-w-[740px] text-balance font-normal">
            {cms.hero.subtitle}
          </p>

          <div className="hv-reveal-cta mt-4 sm:mt-5 lg:mt-6">
            <button
              type="button"
              onClick={() => openTab("produk")}
              onMouseEnter={() => prefetchTab("produk")}
              className="group inline-flex items-center gap-2.5 px-7 sm:px-9 py-3 sm:py-4 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-[13px] sm:text-[15px] font-semibold tracking-wide transition-all duration-300 shadow-[0_16px_36px_-14px_rgba(24,24,27,0.55)] hover:shadow-[0_18px_38px_-12px_rgba(5,150,105,0.48)] hover:-translate-y-0.5 cursor-pointer"
            >
              <span>{cms.hero.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="hv-reveal-photo absolute inset-x-0 bottom-[62px] md:relative md:bottom-auto lg:absolute lg:inset-x-0 lg:bottom-0 z-10 w-full mt-0 md:mt-2 lg:mt-auto flex items-end justify-center pointer-events-none overflow-hidden lg:overflow-visible">
          <div className="relative w-[245vw] h-[62vh] min-h-[380px] max-h-[560px] md:w-[92vw] md:h-[380px] md:min-h-0 md:max-h-none lg:w-[min(78vw,1100px)] lg:h-[58vh] lg:max-h-[600px] shrink-0 flex items-end justify-center -mb-1">
            <Image
              src={cms.hero.heroImage}
              alt="Perancangan sistem digital khusus dengan presisi tinggi oleh Helvetecha"
              fill
              priority
              fetchPriority="high"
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

      {/* Semantic Crawlability & Assistive Navigation Landmark (Zero visual footprint) */}
      <nav
        aria-label="Peta Situs dan Lini Produk Helvetecha"
        className="sr-only"
      >
        <ul>
          <li>
            <Link href="/about">Tentang {cms.brand.legalName}</Link>
          </li>
          <li>
            <Link href="/privacy">Kebijakan Privasi (UU PDP)</Link>
          </li>
          <li>
            <Link href="/terms">Syarat dan Ketentuan Layanan</Link>
          </li>
          <li>
            <Link href="/sla">Kebijakan Lisensi dan SLA</Link>
          </li>
          {cms.products.map((product) => (
            <li key={product.id}>
              <a href={buildProductCanonicalUrl(product.id)}>
                {product.title} — {product.subtitle}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <MobileBottomNav activeTab={activeSheet} onSelectTab={openTab} />

      {hasOpenedSheet && (
        <EditorialSheet
          activeTab={activeSheet}
          onSwitchTab={openTab}
          onClose={() => setActiveSheet(null)}
        >
          {activeSheet === "produk" && (
            <ProductsSheet onNavigateTab={openTab} />
          )}
          {activeSheet === "partnership" && <PartnershipSheet />}
          {activeSheet === "kebijakan" && <PolicySheet />}
          {activeSheet === "dokumentasi" && <DocumentationSheet />}
          {activeSheet === "about" && <AboutSheet onNavigateTab={openTab} />}
        </EditorialSheet>
      )}
    </main>
  );
}
