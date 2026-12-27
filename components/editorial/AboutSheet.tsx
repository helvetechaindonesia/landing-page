"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Compass,
  Layers,
  Mail,
  MessageCircle,
  ShieldCheck,
  FileCheck2,
  Scale,
} from "lucide-react";
import { type SheetTab } from "@/lib/helvetecha-data";
import { useSiteCMS } from "@/components/cms/CMSProvider";
import { buildGmailUrl, buildWaUrl } from "@/lib/cms-types";

interface AboutSheetProps {
  onNavigateTab?: (tab: SheetTab) => void;
}

export default function AboutSheet({ onNavigateTab }: AboutSheetProps) {
  const { cms } = useSiteCMS();
  const waUrl = buildWaUrl(cms.brand.waNumber, cms.brand.waConsultTemplate);
  const emailUrl = buildGmailUrl(
    cms.brand.emailAddress,
    cms.brand.emailConsultSubject,
    cms.brand.emailConsultBody
  );

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* SECTION 1 — EDITORIAL ABOUT HERO */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-zinc-200/90">
        <div className="lg:col-span-8 space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-700 font-semibold">
            {cms.about.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-zinc-900 leading-[1.08]">
            <span className="font-light text-zinc-500 block text-xl sm:text-2xl tracking-[-0.02em] mb-1">
              {cms.about.headlineSub}
            </span>
            {cms.about.headlineMain}{" "}
            <span className="text-emerald-700 font-black">
              {cms.about.headlineAccent}
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-2xl">
            {cms.about.intro}
          </p>
        </div>

        <div className="lg:col-span-4 lg:border-l lg:border-zinc-200/90 lg:pl-6 space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
            DNA Helvetecha
          </p>
          <p className="text-lg font-bold tracking-tight text-zinc-900">
            {cms.brand.dnaTitle}
          </p>
          <p className="italic text-xs sm:text-sm text-zinc-500 leading-relaxed">
            &ldquo;{cms.brand.slogan}&rdquo;
          </p>
        </div>
      </section>

      {/* SECTION 2 — PROFIL, FILOSOFI & VISI MISI */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 tactile-surface rounded-[1.75rem] border border-zinc-200/90 p-7 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-emerald-700 flex items-center justify-center">
              <Building2 className="w-5 h-5" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900">
                Identitas &amp; Filosofi Kerja
              </h2>
              <p className="text-xs text-zinc-500">{cms.brand.legalName}</p>
            </div>
          </div>

          <p className="text-sm text-zinc-600 leading-relaxed">
            {cms.about.philosophy}
          </p>
          <p className="text-sm text-zinc-600 leading-relaxed">
            {cms.about.philosophyExtra}
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="tactile-surface rounded-[1.75rem] border border-zinc-200/90 p-7 space-y-3 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[#F4F4F2] border border-zinc-200/80 text-emerald-700 flex items-center justify-center">
              <Compass className="w-5 h-5" strokeWidth={1.8} />
            </div>
            <h2 className="text-base font-bold text-zinc-900">Visi &amp; Misi</h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              {cms.about.vision}
            </p>
          </div>

          <div className="tactile-surface rounded-[1.75rem] border border-zinc-200/90 p-7 space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-900">
                <Layers className="w-4 h-4 text-emerald-700" />
                <span>{cms.products.length} Product Line Aktif</span>
              </div>
              {onNavigateTab ? (
                <button
                  type="button"
                  onClick={() => onNavigateTab("produk")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  <span>Eksplor</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  <span>Beranda</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {cms.products.map((p) => (
                <span
                  key={p.id}
                  className="px-3 py-1 rounded-full bg-[#F4F4F2] border border-zinc-200/80 text-xs font-semibold text-zinc-800"
                >
                  {p.title}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — DOKUMEN LEGAL RESMI */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Legalitas &amp; Tata Kelola Resmi
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/terms"
            className="group tactile-surface rounded-2xl border border-zinc-200/90 hover:border-emerald-500/45 p-5 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <p className="text-sm font-bold text-zinc-900 group-hover:text-emerald-800">
                  Syarat &amp; Ketentuan
                </p>
                <p className="text-xs text-zinc-500">Deklarasi badan hukum</p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-700 shrink-0" />
          </Link>

          <Link
            href="/privacy"
            className="group tactile-surface rounded-2xl border border-zinc-200/90 hover:border-emerald-500/45 p-5 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <p className="text-sm font-bold text-zinc-900 group-hover:text-emerald-800">
                  Kebijakan Privasi
                </p>
                <p className="text-xs text-zinc-500">Kepatuhan UU PDP</p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-700 shrink-0" />
          </Link>

          <Link
            href="/sla"
            className="group tactile-surface rounded-2xl border border-zinc-200/90 hover:border-emerald-500/45 p-5 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FileCheck2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <p className="text-sm font-bold text-zinc-900 group-hover:text-emerald-800">
                  Lisensi &amp; SLA
                </p>
                <p className="text-xs text-zinc-500">Uptime &amp; garansi</p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-700 shrink-0" />
          </Link>
        </div>
      </section>

      {/* SECTION 4 — SOLID CONTACT BAR */}
      <section className="rounded-[2rem] bg-zinc-900 p-8 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_24px_56px_-20px_rgba(24,24,27,0.4)]">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight">
            Mulai Diskusi Bersama Tim Helvetecha
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Terbuka untuk konsultasi arsitektur sistem, kemitraan strategis,
            maupun pertanyaan seputar lini produk kami.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>WhatsApp</span>
          </a>
          <a
            href={emailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>{cms.brand.emailAddress}</span>
          </a>
        </div>
      </section>
    </div>
  );
}
