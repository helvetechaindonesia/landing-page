"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDollarSign,
  Copyright,
  FileCheck2,
  Handshake,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { buildGmailUrl, buildWaUrl } from "@/services/contact.service";
import { useSiteCMS } from "@/state/cms-context";
import MobileInfiniteStack from "./MobileInfiniteStack";

const principleIconMap = {
  handshake: Handshake,
  dollar: CircleDollarSign,
  copyright: Copyright,
  check: CheckCircle2,
} as const;

export default function PolicySheet() {
  const { cms } = useSiteCMS();
  const waComplaintUrl = buildWaUrl(
    cms.brand.waNumber,
    cms.brand.waComplaintTemplate
  );
  const emailComplaintUrl = buildGmailUrl(
    cms.brand.emailAddress,
    cms.brand.emailComplaintSubject,
    cms.brand.emailComplaintBody
  );

  return (
    <div className="space-y-10">
      <div className="space-y-2 max-w-2xl pb-6 border-b border-zinc-200/80">
        <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-zinc-900">
          Fondasi Cara{" "}
          <span className="text-emerald-700">Kami Bekerja</span>
        </h2>
        <p className="text-sm text-zinc-600 leading-relaxed">
          Transparansi etika kerja, skema lisensi &amp; hak cipta antar jenis
          produk, serta dokumen kebijakan resmi {cms.brand.legalName}.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Prinsip &amp; Etika Kemitraan
        </h3>

        {/* MOBILE ONLY: Prinsip & Etika Kemitraan Stack Card (Infinite, Swipe Kiri-Kanan) */}
        <div className="md:hidden">
          <MobileInfiniteStack
            items={cms.principles}
            cardWidthClass="w-[80vw] max-w-[330px]"
            stageHeightClass="h-[440px]"
            renderCard={(principle) => {
              const Icon = principleIconMap[principle.icon];
              return (
                <article className="h-full tactile-surface rounded-[1.75rem] border border-zinc-200/90 p-6 flex flex-col justify-between gap-4 shadow-[0_22px_50px_-22px_rgba(24,24,27,0.22)]">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-700 flex items-center justify-center">
                      <Icon className="w-5 h-5" strokeWidth={1.8} />
                    </div>

                    <div>
                      <h4 className="text-lg font-bold tracking-[-0.02em] text-zinc-900 mb-1.5 leading-snug">
                        {principle.title}
                      </h4>
                      <p className="text-xs text-zinc-600 leading-relaxed line-clamp-5">
                        {principle.content}
                      </p>
                    </div>
                  </div>

                  {principle.notes && principle.notes.length > 0 && (
                    <ul className="pt-3 border-t border-zinc-100 space-y-1.5">
                      {principle.notes.slice(0, 3).map((note) => (
                        <li
                          key={note}
                          className="flex items-start gap-2 text-[11.5px] text-zinc-600 leading-snug"
                        >
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                          <span className="line-clamp-2">{note}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            }}
          />
        </div>

        {/* DESKTOP ONLY: 2-Column Principles Grid (100% Untouched) */}
        <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-5">
          {cms.principles.map((principle) => {
            const Icon = principleIconMap[principle.icon];
            return (
              <article
                key={principle.index}
                className="tactile-surface rounded-[1.5rem] border border-zinc-200/90 hover:border-emerald-500/40 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-colors duration-200"
              >
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                  </div>

                  <div>
                    <h4 className="text-lg font-bold tracking-[-0.02em] text-zinc-900 mb-2">
                      {principle.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {principle.content}
                    </p>
                  </div>
                </div>

                {principle.notes && principle.notes.length > 0 && (
                  <ul className="pt-4 border-t border-zinc-100 space-y-2">
                    {principle.notes.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-2 text-xs text-zinc-600 leading-relaxed"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* DOKUMEN HUKUM & KEBIJAKAN RESMI (TETAP SAMA) */}
      <div className="space-y-4">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Dokumen Hukum &amp; Kebijakan Resmi
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            href="/privacy"
            className="group tactile-surface rounded-[1.5rem] border border-zinc-200/90 hover:border-emerald-500/40 p-6 flex items-start justify-between gap-4 transition-all"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#F2F2F0] border border-zinc-200/80 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors">
                Kebijakan Privasi
              </h4>
              <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
                Tata kelola pengumpulan, keamanan, dan pelindungan data pribadi
                sesuai UU PDP.
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-700 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <Link
            href="/terms"
            className="group tactile-surface rounded-[1.5rem] border border-zinc-200/90 hover:border-emerald-500/40 p-6 flex items-start justify-between gap-4 transition-all"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#F2F2F0] border border-zinc-200/80 text-emerald-700 flex items-center justify-center">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors">
                Syarat &amp; Ketentuan
              </h4>
              <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
                Deklarasi resmi badan hukum, ketentuan layanan, lisensi, dan hak
                cipta sistem.
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-700 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <Link
            href="/sla"
            className="group tactile-surface rounded-[1.5rem] border border-zinc-200/90 hover:border-emerald-500/40 p-6 flex items-start justify-between gap-4 transition-all"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#F2F2F0] border border-zinc-200/80 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors">
                Lisensi &amp; SLA
              </h4>
              <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
                Komitmen uptime {cms.legalDocs.slaUptime}, waktu respon insiden,
                pencadangan data, dan garansi teknis.
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-700 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>

      {/* CTA CARD (RINGKAS DI MOBILE, UTUH DI DESKTOP) */}
      <section className="rounded-[1.75rem] sm:rounded-[2rem] bg-zinc-900 p-6 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-5 md:gap-8 shadow-[0_24px_56px_-20px_rgba(24,24,27,0.4)]">
        <div className="space-y-2 max-w-xl">
          <h3 className="text-xl sm:text-3xl font-bold tracking-[-0.03em] text-white leading-tight">
            Layanan Aduan &amp; Klarifikasi Kebijakan
          </h3>
          <p className="hidden md:block text-sm text-zinc-300 leading-relaxed">
            Menemukan kendala privasi, pelanggaran hak cipta, atau butuh
            klarifikasi terkait lisensi &amp; ketentuan kami? Sampaikan aduan
            resmi Anda langsung ke tim kami.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
          <a
            href={waComplaintUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Ajukan Aduan</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>

          <a
            href={emailComplaintUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Aduan via Email</span>
          </a>
        </div>
      </section>
    </div>
  );
}
