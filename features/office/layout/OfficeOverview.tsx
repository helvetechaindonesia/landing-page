"use client";

import { ArrowUpRight, FileText, Monitor } from "lucide-react";
import type { SiteCMSData } from "@/domain/types";
import {
  OFFICE_MOBILE_ITEMS,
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
      mobileTab: "products" as OfficeTab,
    },
    {
      label: "Skema Lisensi",
      value: cms.licenseTiers.length,
      sub: cms.licenseTiers.map((t) => t.licenseName).join(" · "),
      tab: "products" as OfficeTab,
      mobileTab: "products" as OfficeTab,
    },
    {
      label: "Mitra Strategis",
      value: cms.partners.length,
      sub: `${cms.workflowSteps.length} Tahap Kemitraan`,
      tab: "partnership" as OfficeTab,
      mobileTab: "overview" as OfficeTab,
    },
    {
      label: "Dokumen & Genesis",
      value: cms.documents.length + cms.genesisArchive.length,
      sub: `${cms.documents.length} Publikasi · ${cms.genesisArchive.length} Genesis`,
      tab: "documentation" as OfficeTab,
      mobileTab: "overview" as OfficeTab,
    },
  ];

  const desktopOnlyCount = OFFICE_SIDEBAR_ITEMS.filter(
    (i) => !i.mobileVisible
  ).length;

  return (
    <div className="space-y-5 sm:space-y-8">
      <section className="rounded-[1.5rem] sm:rounded-[1.75rem] bg-zinc-900 p-5 sm:p-9 text-white flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 shadow-[0_24px_56px_-20px_rgba(24,24,27,0.35)]">
        <div className="space-y-1.5 sm:space-y-2 max-w-xl">
          <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-emerald-400">
            Helvetecha Office · Workspace
          </span>
          <h2 className="text-xl sm:text-3xl font-bold tracking-[-0.03em]">
            Halo, {activeUserName || cms.userProfile.name}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Pantau komunikasi email, katalog produk, aktivitas tim, dan keamanan
            akun secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab("email")}
            className="lg:hidden flex-1 sm:flex-none min-h-[44px] px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Buka Kotak Email
          </button>
          <button
            type="button"
            onClick={() => onSelectTab("products")}
            className="flex-1 sm:flex-none min-h-[44px] px-5 py-2.5 sm:py-3 rounded-full bg-zinc-800 lg:bg-emerald-600 hover:bg-emerald-500 border border-zinc-700 lg:border-transparent text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            Kelola Produk
          </button>
          <button
            type="button"
            onClick={() => onSelectTab("hero")}
            className="hidden lg:inline-flex px-5 py-3 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Edit Beranda
          </button>
        </div>
      </section>

      {/* 2x2 Compact KPI Grid on Mobile, 4-Column on Desktop */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() =>
              onSelectTab(
                typeof window !== "undefined" && window.innerWidth < 1024
                  ? kpi.mobileTab
                  : kpi.tab
              )
            }
            className="group text-left tactile-surface rounded-[1.25rem] sm:rounded-[1.5rem] border border-zinc-200/90 hover:border-emerald-500/45 p-4 sm:p-6 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-zinc-500 truncate">
                {kpi.label}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-300 group-hover:text-emerald-700 transition-colors shrink-0" />
            </div>
            <p className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900">
              {String(kpi.value).padStart(2, "0")}
            </p>
            <p className="text-[11px] sm:text-xs text-zinc-500 mt-1 truncate">
              {kpi.sub}
            </p>
          </button>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        <section className="lg:col-span-7 rounded-[1.5rem] bg-white border border-zinc-200/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-zinc-900">
              Akses Cepat Workspace
            </h3>
            <span className="lg:hidden inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400">
              <Monitor className="w-3 h-3" />
              <span>+{desktopOnlyCount} editor di Desktop</span>
            </span>
          </div>

          {/* Mobile Quick Grid (Focused Mobile-Ready Workspaces Only) */}
          <div className="grid grid-cols-2 gap-2.5 lg:hidden">
            {OFFICE_MOBILE_ITEMS.filter((i) => i.id !== "overview").map(
              (mod) => {
                const Icon = mod.icon;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectTab(mod.id)}
                    className="flex flex-col items-start gap-2.5 p-4 rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 active:scale-[0.98] transition-all cursor-pointer text-left"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-emerald-700 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-zinc-900">
                      {mod.label}
                    </span>
                  </button>
                );
              }
            )}
          </div>

          {/* Desktop Full Quick Grid (All 10 Modules) */}
          <div className="hidden lg:grid grid-cols-2 gap-3">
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
                      <span className="text-sm font-bold text-zinc-900 truncate">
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

        <section className="lg:col-span-5 rounded-[1.5rem] bg-white border border-zinc-200/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-zinc-900 flex items-center gap-2">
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
