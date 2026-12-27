"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageCircle,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useSiteCMS } from "@/components/cms/CMSProvider";
import { buildGmailUrl, buildWaUrl } from "@/lib/cms-types";
import {
  buildMainSiteUrl,
  buildProductSubdomainUrl,
  getProductLandingProfile,
  normalizeStandardSpecs,
  shouldShowPricingTable,
} from "@/lib/product-landing-content";
import ConsultMenu from "@/components/editorial/ConsultMenu";

interface ProductLineLandingProps {
  slug: string;
}

export default function ProductLineLanding({ slug }: ProductLineLandingProps) {
  const { cms } = useSiteCMS();
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [capPage, setCapPage] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  const normalizedSlug = slug.toLowerCase();
  const product = cms.products.find(
    (p) => p.id.toLowerCase() === normalizedSlug
  );

  // Sync video playback cleanly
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
  }, [isPlaying, isMuted, product?.video]);

  // Solid physical GSAP entrance (no opacity fade)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-pl-rise]", {
        y: 22,
        duration: 0.48,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, pageRef);

    return () => ctx.revert();
  }, [normalizedSlug]);

  const handleBackToMain = () => {
    window.location.assign(buildMainSiteUrl());
  };

  const handleGoProduct = (targetSlug: string) => {
    window.location.assign(buildProductSubdomainUrl(targetSlug));
  };

  if (!product) {
    return (
      <div className="min-h-dvh studio-canvas-bg text-zinc-900 flex flex-col justify-between px-6 sm:px-10 py-8">
        <header className="w-full max-w-[1380px] mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={handleBackToMain}
            className="text-2xl font-bold tracking-tighter text-zinc-900 cursor-pointer"
          >
            {cms.brand.wordmarkPrefix}
            <span className="text-emerald-600">{cms.brand.wordmarkAccent}</span>
            .
          </button>
          <button
            type="button"
            onClick={handleBackToMain}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-zinc-200 hover:border-zinc-900 text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Helvetecha</span>
          </button>
        </header>

        <main className="max-w-xl mx-auto text-center space-y-5">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-zinc-900">
            Lini produk &ldquo;{slug}&rdquo; belum terdaftar.
          </h1>
          <p className="text-sm text-zinc-600">
            Pilih salah satu Product Line resmi Helvetecha di bawah ini atau
            kembali ke situs utama.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {cms.products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleGoProduct(p.id)}
                className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {p.title}
              </button>
            ))}
          </div>
        </main>

        <footer className="w-full max-w-[1380px] mx-auto text-right">
          <span className="text-[11px] text-zinc-500">
            © {new Date().getFullYear()} {cms.brand.legalName}.
          </span>
        </footer>
      </div>
    );
  }

  const profile = getProductLandingProfile(product, cms.brand.legalName);
  const showPricing = shouldShowPricingTable(product, profile);
  const standardSpecs = normalizeStandardSpecs(product);
  const matchedTier =
    cms.licenseTiers.find((t) => t.id === profile.licenseId) ||
    cms.licenseTiers[0];

  const CAPS_PER_PAGE = 6;
  const totalCapPages = Math.max(
    1,
    Math.ceil(profile.capabilities.length / CAPS_PER_PAGE)
  );
  const safeCapPage = Math.min(capPage, totalCapPages - 1);
  const visibleCapabilities = profile.capabilities.slice(
    safeCapPage * CAPS_PER_PAGE,
    (safeCapPage + 1) * CAPS_PER_PAGE
  );

  const waProductUrl = buildWaUrl(cms.brand.waNumber, profile.waTemplate);
  const emailProductUrl = buildGmailUrl(
    cms.brand.emailAddress,
    profile.emailSubject,
    profile.emailBody
  );

  return (
    <div
      ref={pageRef}
      className="min-h-dvh studio-canvas-bg text-zinc-900 selection:bg-emerald-600 selection:text-white"
    >
      {/* Clean Sticky Swiss Topbar */}
      <header className="sticky top-0 z-40 bg-[#F4F4F2]/92 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 h-16 lg:h-[4.5rem] flex items-center justify-between gap-4">
          {/* Left: Helvetecha Wordmark / Product Name (Clean, no pill badge) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleBackToMain}
              aria-label="Kembali ke situs utama Helvetecha"
              className="text-xl sm:text-2xl font-bold tracking-tighter text-zinc-900 hover:opacity-80 transition-opacity cursor-pointer shrink-0"
            >
              {cms.brand.wordmarkPrefix}
              <span className="text-emerald-600">
                {cms.brand.wordmarkAccent}
              </span>
              .
            </button>
            <span className="text-zinc-300 font-light">/</span>
            <span className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 truncate">
              {product.title}
            </span>
          </div>

          {/* Center: Clean Section Nav */}
          <nav
            aria-label="Navigasi halaman produk"
            className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-white/80 border border-zinc-200/90"
          >
            {[
              { href: "#ikhtisar", label: "Ikhtisar" },
              { href: "#kapabilitas", label: "Fitur" },
              { href: "#skenario", label: "Skenario" },
              ...(showPricing ? [{ href: "#harga", label: "Harga" }] : []),
              { href: "#lisensi", label: "Lisensi" },
            ].map((nav) => (
              <a
                key={nav.href}
                href={nav.href}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-[#F4F4F2] transition-colors"
              >
                {nav.label}
              </a>
            ))}
          </nav>

          {/* Right: Morphing Consult Menu Only */}
          <div className="flex items-center shrink-0">
            <ConsultMenu />
          </div>
        </div>
      </header>

      <main className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 space-y-20 sm:space-y-28">
        {/* SECTION 1 — HERO SHOWCASE */}
        <section
          id="ikhtisar"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center scroll-mt-24"
        >
          <div className="lg:col-span-6 space-y-6">
            <div data-pl-rise>
              <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] leading-[1.06] tracking-[-0.035em] text-zinc-900">
                <span className="font-medium text-zinc-700">
                  {profile.heroLead}{" "}
                </span>
                <span className="font-extrabold text-emerald-600">
                  {profile.heroHighlight}
                </span>
              </h1>
            </div>

            <p
              data-pl-rise
              className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl"
            >
              {product.description}
            </p>

            {/* Standardized 3 Info Cards: Lisensi · Jenis Produk · Sektor */}
            <div
              data-pl-rise
              className="grid grid-cols-3 gap-3 max-w-lg pt-1"
            >
              {standardSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl bg-white border border-zinc-200/90 px-4 py-3"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {spec.label}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-zinc-900 mt-0.5 truncate">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Standardized Primary Solid CTA ("Pesan {Nama Produk}") */}
            <div
              data-pl-rise
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <a
                href={waProductUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors shadow-[0_14px_30px_-14px_rgba(24,24,27,0.45)]"
              >
                <span>Pesan {product.title}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <a
                href="#kapabilitas"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-zinc-200/90 hover:border-zinc-900 text-zinc-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Lihat Fitur</span>
              </a>
            </div>
          </div>

          {/* Right 6 Cols: Seamless Transparent Device Mockup Banner */}
          <div
            data-pl-rise
            className="lg:col-span-6 relative w-full aspect-[16/10] flex items-center justify-center"
          >
            <Image
              src={product.image}
              alt={`Tampilan produk ${product.title}`}
              fill
              priority
              unoptimized={product.image.startsWith("/uploads/")}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain select-none pointer-events-none"
            />
          </div>
        </section>

        {/* SECTION 2 — 9:16 INTERACTIVE VIDEO PREVIEW + CORE CAPABILITIES (PIXEL-ALIGNED HEIGHT) */}
        <section
          id="kapabilitas"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-center lg:items-stretch pt-12 border-t border-zinc-200/90 scroll-mt-24"
        >
          {/* Left 4 Cols: Pure 9:16 Video Filling Full Column Width & Matching Right Container Height */}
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
                ref={videoRef}
                src={product.video}
                poster={product.poster}
                loop
                muted={isMuted}
                playsInline
                preload="auto"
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

          {/* Right 8 Cols: Capabilities Container Stretched Flush Top-to-Bottom with 9:16 Video */}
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

        {/* SECTION 3 — SKENARIO PENERAPAN (CLEAN SWISS EDITORIAL INDEX LIST, NO EYEBROW) */}
        <section
          id="skenario"
          className="space-y-5 pt-12 border-t border-zinc-200/90 scroll-mt-24"
        >
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-900">
            {profile.scenariosTitle}
          </h2>

          <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 divide-y divide-zinc-200/75 overflow-hidden">
            {profile.scenarios.map((sc, idx) => (
              <div
                key={sc.title}
                className="px-6 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-start"
              >
                <div className="lg:col-span-4 flex items-start gap-4">
                  <span className="font-mono text-xs font-semibold text-zinc-400 pt-0.5">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                      {sc.sector}
                    </span>
                    <h3 className="text-base font-bold text-zinc-900 mt-0.5">
                      {sc.title}
                    </h3>
                  </div>
                </div>
                <p className="lg:col-span-8 text-xs sm:text-sm text-zinc-600 leading-relaxed pl-8 lg:pl-0">
                  {sc.outcome}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3B — DYNAMIC PRICING TABLE (AUTO FOR SaaS, TOGGLE FOR JUAL LEPAS) */}
        {showPricing && profile.pricingPlans.length > 0 && (
          <section
            id="harga"
            className="space-y-6 pt-12 border-t border-zinc-200/90 scroll-mt-24"
          >
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-900">
                {profile.pricingTitle}
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                {profile.pricingSubtitle}
              </p>
            </div>

            <div
              className={`grid grid-cols-1 gap-5 ${
                profile.pricingPlans.length === 2
                  ? "md:grid-cols-2"
                  : "lg:grid-cols-3"
              }`}
            >
              {profile.pricingPlans.map((plan) => {
                const planWaUrl = buildWaUrl(
                  cms.brand.waNumber,
                  `Halo Tim Helvetecha,\n\nSaya tertarik memesan paket "${plan.name}" (${plan.price} ${plan.period}) untuk produk ${product.title}.\n\nNama:\nBisnis / Instansi:\n\nTerima kasih.`
                );
                return (
                  <article
                    key={plan.id}
                    className={`rounded-[1.75rem] p-7 flex flex-col justify-between gap-6 transition-colors ${
                      plan.highlighted
                        ? "bg-white border-2 border-emerald-600 shadow-[0_24px_56px_-24px_rgba(5,150,105,0.22)]"
                        : "bg-white border border-zinc-200/90"
                    }`}
                  >
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold tracking-[-0.02em] text-zinc-900">
                          {plan.name}
                        </h3>
                        {plan.badge && (
                          <span
                            className={`font-mono text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full ${
                              plan.highlighted
                                ? "bg-emerald-600 text-white"
                                : "bg-[#F4F4F2] border border-zinc-200 text-zinc-700"
                            }`}
                          >
                            {plan.badge}
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="text-3xl font-black tracking-[-0.03em] text-zinc-900">
                          {plan.price}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-400 mt-0.5">
                          {plan.period}
                        </p>
                      </div>

                      <p className="text-xs sm:text-[13.5px] text-zinc-600 leading-relaxed">
                        {plan.description}
                      </p>

                      <ul className="space-y-2.5 pt-4 border-t border-zinc-100">
                        {plan.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-700"
                          >
                            <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={planWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                        plan.highlighted
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-zinc-900 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      <span>{plan.ctaLabel || `Pesan ${plan.name}`}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 4 — SKEMA LISENSI (PROMINENT STRUCTURED LICENSE & PRODUCT TYPE BLOCK BELOW DESCRIPTION) */}
        {matchedTier && (
          <section
            id="lisensi"
            className="pt-12 border-t border-zinc-200/90 scroll-mt-24"
          >
            <div className="rounded-[1.75rem] bg-white border border-zinc-200/90 p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-zinc-900">
                    {profile.licenseTitle?.trim() || matchedTier.tagline}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mt-2.5">
                    {profile.licenseNote}
                  </p>
                </div>

                {/* Clear, Prominent 2-Column License & Product Type Readout Below Description */}
                <div className="pt-5 border-t border-zinc-100 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 px-5 py-3.5">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                      Skema Lisensi
                    </p>
                    <p className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-700 mt-1">
                      {matchedTier.licenseName}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 px-5 py-3.5">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                      Jenis Produk
                    </p>
                    <p className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 mt-1">
                      {standardSpecs[1]?.value || matchedTier.productType}
                    </p>
                  </div>
                </div>
              </div>

              <ul className="lg:col-span-6 space-y-3 lg:pl-8 lg:border-l border-zinc-100">
                {matchedTier.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700"
                  >
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* SECTION 5 — SOLID DARK CONSULTATION CALLOUT */}
        <section className="rounded-[2rem] bg-zinc-900 p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_24px_60px_-20px_rgba(24,24,27,0.42)]">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight">
              {profile.closingHeadline}
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {profile.closingDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={waProductUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Pesan {product.title}</span>
            </a>
            <a
              href={emailProductUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Kirim Email</span>
            </a>
          </div>
        </section>
      </main>

      {/* Footer: Other Product Lines Switcher + Bottom-Right Copyright */}
      <footer className="border-t border-zinc-200/90 mt-10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mr-1">
              Product Line:
            </span>
            {cms.products.map((p) => {
              const isCurrent = p.id === product.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleGoProduct(p.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? "bg-zinc-900 text-white"
                      : "bg-white border border-zinc-200 text-zinc-600 hover:border-emerald-600 hover:text-emerald-700"
                  }`}
                >
                  {p.title}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-zinc-500 text-right">
            © {new Date().getFullYear()} {cms.brand.legalName}. Seluruh hak
            cipta dilindungi.
          </span>
        </div>
      </footer>
    </div>
  );
}
