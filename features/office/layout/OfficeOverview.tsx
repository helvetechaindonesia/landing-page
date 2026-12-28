"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import type { SiteCMSData } from "@/domain/types";
import {
  OFFICE_SIDEBAR_ITEMS,
  type OfficeTab,
} from "@/features/office/shared/types";

interface OfficeOverviewProps {
  cms: SiteCMSData;
  activeUserName?: string;
  onSelectTab: (tab: OfficeTab) => void;
}

export default function OfficeOverview({
  cms,
  activeUserName,
  onSelectTab,
}: OfficeOverviewProps) {
  const kpis = [
    {
      label: "Product Line",
      value: cms.products.length,
      sub: `${cms.products.filter((p) => Boolean(p.video)).length} Video 9:16 aktif`,
      tab: "products" as OfficeTab,
    },
    {
      label: "Skema Lisensi",
      value: cms.licenseTiers.length,
      sub: cms.licenseTiers.map((t) => t.licenseName).join(" · "),
      tab: "products" as OfficeTab,
    },
    {
      label: "Mitra Strategis",
      value: cms.partners.length,
      sub: `${cms.workflowSteps.length} Tahap Kemitraan`,
      tab: "partnership" as OfficeTab,
    },
    {
      label: "Dokumen & Genesis",
      value: cms.documents.length + cms.genesisArchive.length,
      sub: `${cms.documents.length} Publikasi · ${cms.genesisArchive.length} Genesis`,
      tab: "documentation" as OfficeTab,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-[1.75rem] bg-zinc-900 p-7 sm:p-9 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_24px_56px_-20px_rgba(24,24,27,0.35)]">
        <div className="space-y-2 max-w-xl">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400">
            Helvetecha Office · Content Management System
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em]">
            Selamat datang, {activeUserName || cms.userProfile.name}
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Kelola seluruh halaman situs, katalog produk &amp; lisensi,
            kemitraan, pustaka dokumen, hingga keamanan sesi dan tim dari satu
            ruang kendali terstruktur.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab("products")}
            className="px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            Kelola Produk &amp; Lisensi
          </button>
          <button
            type="button"
            onClick={() => onSelectTab("hero")}
            className="px-5 py-3 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            Edit Beranda
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onSelectTab(kpi.tab)}
            className="group text-left tactile-surface rounded-[1.5rem] border border-zinc-200/90 hover:border-emerald-500/45 p-6 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                {kpi.label}
              </span>
              <ArrowUpRight className="w-4 h-4 text-zinc-300 group-hover:text-emerald-700 transition-colors" />
            </div>
            <p className="text-3xl font-black tracking-tight text-zinc-900">
              {String(kpi.value).padStart(2, "0")}
            </p>
            <p className="text-xs text-zinc-500 mt-1.5 truncate">{kpi.sub}</p>
          </button>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-[1.5rem] bg-white border border-zinc-200/90 p-6 space-y-4">
          <h3 className="text-base font-bold text-zinc-900">
            Akses Cepat Bagian Dashboard
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OFFICE_SIDEBAR_ITEMS.filter((i) => i.id !== "overview").map(
              (mod) => {
                const Icon = mod.icon;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectTab(mod.id)}
                    className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#F7F7F5] hover:bg-emerald-50/70 border border-zinc-200/80 hover:border-emerald-300 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-emerald-700 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-zinc-900 truncate">
                        {mod.label}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-700 shrink-0" />
                  </button>
                );
              }
            )}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-[1.5rem] bg-white border border-zinc-200/90 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>Aktivitas Terbaru</span>
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab("profile")}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Semua
            </button>
          </div>
          <div className="divide-y divide-zinc-100">
            {cms.activityLog.slice(0, 5).map((log) => (
              <div key={log.id} className="py-3 space-y-0.5">
                <p className="text-xs font-semibold text-zinc-900 leading-snug">
                  {log.summary}
                </p>
                <p className="font-mono text-[10px] text-zinc-400">
                  {log.module} · {log.timestamp}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
