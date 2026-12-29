"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageCircle,
} from "lucide-react";
import { buildGmailUrl, buildWaUrl } from "@/services/contact.service";
import { useSiteCMS } from "@/state/cms-context";
import MobileInfiniteStack from "./MobileInfiniteStack";

export default function PartnershipSheet() {
  const { cms } = useSiteCMS();
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [partnerStep, setPartnerStep] = useState(0);
  const [partnerDragX, setPartnerDragX] = useState(0);
  const [isPartnerDragging, setIsPartnerDragging] = useState(false);

  const partnerTouchStartX = useRef(0);
  const partnerTouchStartY = useRef(0);
  const partnerAxisLock = useRef<"x" | "y" | null>(null);
  const partnerDidSwipe = useRef(false);

  const steps = cms.workflowSteps;
  const partners = cms.partners;
  const activeStep = steps[activeStepIdx] || steps[0];
  const partnerCount = partners.length || 1;
  const waUrl = buildWaUrl(cms.brand.waNumber, cms.brand.waConsultTemplate);
  const emailUrl = buildGmailUrl(
    cms.brand.emailAddress,
    cms.brand.emailConsultSubject,
    cms.brand.emailConsultBody
  );

  const prevPartner = () => setPartnerStep((s) => s - 1);
  const nextPartner = () => setPartnerStep((s) => s + 1);
  const partnerOffsets = [-2, -1, 0, 1, 2];

  const handlePartnerTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    partnerTouchStartX.current = e.touches[0].clientX;
    partnerTouchStartY.current = e.touches[0].clientY;
    partnerAxisLock.current = null;
    partnerDidSwipe.current = false;
    setIsPartnerDragging(true);
  };

  const handlePartnerTouchMove = (e: React.TouchEvent) => {
    if (!isPartnerDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - partnerTouchStartX.current;
    const dy = e.touches[0].clientY - partnerTouchStartY.current;

    if (partnerAxisLock.current === null) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        partnerAxisLock.current = "x";
      } else if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
        partnerAxisLock.current = "y";
      }
    }

    if (partnerAxisLock.current === "x") {
      if (Math.abs(dx) > 10) partnerDidSwipe.current = true;
      setPartnerDragX(Math.max(-140, Math.min(140, dx)));
    }
  };

  const handlePartnerTouchEnd = () => {
    if (partnerAxisLock.current === "x") {
      if (partnerDragX <= -36) {
        nextPartner();
      } else if (partnerDragX >= 36) {
        prevPartner();
      }
    }
    partnerAxisLock.current = null;
    setIsPartnerDragging(false);
    setPartnerDragX(0);
  };

  return (
    <div className="space-y-12 sm:space-y-14">
      <section className="space-y-6 md:space-y-8">
        <div className="text-center space-y-1.5">
          <h2 className="text-xl sm:text-2xl tracking-[-0.025em] text-zinc-900">
            <span className="font-light text-zinc-500">Alur </span>
            <span className="font-bold text-zinc-900">Kemitraan</span>
          </h2>
          <p className="hidden md:block text-xs sm:text-sm text-zinc-500">
            Klik setiap tahapan di bawah untuk melihat detail proses kerja kami.
          </p>
        </div>

        {/* MOBILE ONLY: Alur Kemitraan Stack Card (Infinite, Swipe Kiri-Kanan, Konten Tuntas) */}
        <div className="md:hidden">
          <MobileInfiniteStack
            items={steps}
            cardWidthClass="w-[82vw] max-w-[335px]"
            autoHeight
            renderCard={(flow) => (
              <article className="h-full tactile-surface rounded-[1.75rem] border border-zinc-200/90 p-6 flex flex-col justify-between gap-4 shadow-[0_22px_50px_-22px_rgba(24,24,27,0.22)]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-full bg-emerald-600 text-white font-mono text-sm font-bold flex items-center justify-center shadow-[0_10px_22px_-8px_rgba(5,150,105,0.55)]">
                      {flow.step}
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                      {flow.title}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold tracking-[-0.03em] text-zinc-900 leading-snug">
                    {flow.headline}
                  </h3>

                  <p className="text-xs text-zinc-700 leading-relaxed">
                    {flow.detailPrimary}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-zinc-100">
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    {flow.detailSecondary}
                  </p>
                </div>
              </article>
            )}
          />
        </div>

        {/* DESKTOP ONLY: Original Connected Stepper + Detail Cards (100% Untouched) */}
        <div className="hidden md:block space-y-8">
          <div className="w-full overflow-x-auto pb-2">
            <div className="min-w-[640px] max-w-4xl mx-auto flex items-start justify-between px-2">
              {steps.map((flow, idx) => {
                const isActive = idx === activeStepIdx;
                const isPast = idx < activeStepIdx;
                return (
                  <div
                    key={flow.step}
                    className="flex items-start flex-1 last:flex-none"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      className="group flex flex-col items-center gap-2.5 cursor-pointer focus:outline-none w-24 sm:w-28 shrink-0"
                    >
                      <span
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-mono text-sm sm:text-base font-bold transition-all duration-300 border ${
                          isActive
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-[0_12px_28px_-8px_rgba(5,150,105,0.55)] scale-105"
                            : isPast
                              ? "bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                              : "bg-white border-zinc-300 text-zinc-700 group-hover:border-emerald-500 group-hover:text-emerald-700"
                        }`}
                      >
                        {flow.step}
                      </span>
                      <span
                        className={`text-[11px] sm:text-xs font-semibold text-center leading-tight transition-colors ${
                          isActive
                            ? "text-zinc-900"
                            : "text-zinc-500 group-hover:text-zinc-800"
                        }`}
                      >
                        {flow.title}
                      </span>
                    </button>

                    {idx < steps.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="flex-1 h-12 sm:h-14 flex items-center justify-center px-2"
                      >
                        <svg
                          viewBox="0 0 80 16"
                          fill="none"
                          className={`w-full max-w-[72px] h-4 transition-colors duration-300 ${
                            isPast ? "text-emerald-600" : "text-zinc-300"
                          }`}
                        >
                          <line
                            x1="2"
                            y1="8"
                            x2="72"
                            y2="8"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                          <path
                            d="M66 3.5L73 8L66 12.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="max-w-5xl mx-auto space-y-5 pt-2">
            <div className="space-y-1.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Tahap {activeStep.step} · {activeStep.title}
              </span>
              <h3 className="text-2xl sm:text-4xl font-bold tracking-[-0.035em] text-zinc-900 leading-tight">
                {activeStep.headline}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-6 sm:p-8 shadow-[0_8px_24px_-14px_rgba(24,24,27,0.08)]">
                <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                  {activeStep.detailPrimary}
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-6 sm:p-8 shadow-[0_8px_24px_-14px_rgba(24,24,27,0.08)]">
                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                  {activeStep.detailSecondary}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== DAFTAR MITRA & KOLABORATOR (TETAP + SUPPORT LOGO POIN 8) ==================== */}
      <section className="max-w-5xl mx-auto pt-8 border-t border-zinc-200/90 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg sm:text-xl font-bold tracking-[-0.025em] text-zinc-900">
              Daftar Mitra &amp; Kolaborator
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
              Perusahaan dan organisasi yang tumbuh bersama sistem Helvetecha.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={prevPartner}
              aria-label="Mitra sebelumnya"
              className="w-10 h-10 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 hover:text-emerald-700 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextPartner}
              aria-label="Mitra berikutnya"
              className="w-10 h-10 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 hover:text-emerald-700 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          className="relative w-full h-60 flex items-center justify-center overflow-hidden select-none touch-pan-y"
          style={{ minHeight: "230px" }}
          onTouchStart={handlePartnerTouchStart}
          onTouchMove={handlePartnerTouchMove}
          onTouchEnd={handlePartnerTouchEnd}
          onTouchCancel={handlePartnerTouchEnd}
        >
          {partnerOffsets.map((offset) => {
            const slot = partnerStep + offset;
            const idx = ((slot % partnerCount) + partnerCount) % partnerCount;
            const partner = partners[idx];
            const abs = Math.abs(offset);

            const dragFactor = abs === 0 ? 1 : abs === 1 ? 0.72 : 0.45;
            const translateX = offset * 175 + Math.round(partnerDragX * dragFactor);
            const scale = abs === 0 ? 1 : abs === 1 ? 0.8 : 0.62;
            const opacity = abs === 0 ? 1 : abs === 1 ? 0.58 : 0.22;
            const zIndex = 30 - abs * 10;

            return (
              <button
                key={slot}
                type="button"
                onClick={() => {
                  if (partnerDidSwipe.current) return;
                  setPartnerStep(slot);
                }}
                aria-label={`Lihat mitra ${partner.name}`}
                className={`will-change-transform absolute flex flex-col items-center gap-3 cursor-pointer focus:outline-none ${
                  isPartnerDragging
                    ? "transition-none"
                    : "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                }`}
                style={{
                  transform: `translate3d(${translateX}px, 0, 0) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
              >
                <div
                  className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white flex flex-col items-center justify-center overflow-hidden transition-colors duration-300 ${
                    abs === 0
                      ? "border-2 border-emerald-600 shadow-[0_20px_44px_-16px_rgba(5,150,105,0.28)]"
                      : "border border-zinc-200 shadow-sm"
                  }`}
                >
                  {partner.logoUrl ? (
                    <Image
                      src={partner.logoUrl}
                      alt={partner.name}
                      fill
                      unoptimized={partner.logoUrl.startsWith("/uploads/")}
                      sizes="128px"
                      className="object-contain p-4 select-none pointer-events-none"
                    />
                  ) : (
                    <span
                      className={`text-3xl sm:text-4xl font-black tracking-tight ${
                        abs === 0 ? "text-emerald-700" : "text-zinc-700"
                      }`}
                    >
                      {partner.name.charAt(0)}
                    </span>
                  )}
                </div>

                <div className="text-center">
                  <p className="text-sm font-bold text-zinc-900 whitespace-nowrap">
                    {partner.name}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 whitespace-nowrap">
                    {partner.sector}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== CTA CARD (RINGKAS DI MOBILE, UTUH DI DESKTOP) ==================== */}
      <section className="max-w-5xl mx-auto rounded-[1.75rem] sm:rounded-[2rem] bg-zinc-900 p-6 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-5 md:gap-8 shadow-[0_24px_56px_-20px_rgba(24,24,27,0.4)]">
        <div className="space-y-2.5 max-w-xl">
          <h3 className="text-xl sm:text-3xl font-bold tracking-[-0.03em] text-white leading-tight">
            Siap Membangun Sistem Bersama Helvetecha?
          </h3>
          <p className="hidden md:block text-sm text-zinc-300 leading-relaxed">
            Jadwalkan sesi diskusi awal bersama tim konsultan dan engineer kami
            untuk merancang skema kemitraan yang tepat bagi bisnis Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Jadilah Partner</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>

          <a
            href={emailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Kirim Email</span>
          </a>
        </div>
      </section>
    </div>
  );
}
