"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  FileText,
  Globe,
  Handshake,
  Home as HomeIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { useSiteCMS } from "@/components/cms/CMSProvider";
import type { SiteCMSData } from "@/lib/cms-types";
import {
  AboutAndIdentityModule,
  HeroCMSModule,
} from "@/components/office/HeroAndBrandModule";
import { ProductsAndVideosModule } from "@/components/office/ProductsAndVideosModule";
import { ProductLandingCMSModule } from "@/components/office/ProductLandingCMSModule";
import {
  DocumentationModule,
  PartnershipModule,
} from "@/components/office/PartnershipAndDocsModule";
import {
  PolicyAndLegalModule,
  UserProfileModule,
  type OfficeSessionInfo,
} from "@/components/office/PolicyAndProfileModule";

type OfficeTab =
  | "overview"
  | "hero"
  | "product-landing"
  | "products"
  | "partnership"
  | "documentation"
  | "policy"
  | "about"
  | "profile";

const SIDEBAR_ITEMS: {
  id: OfficeTab;
  label: string;
  group: "ikhtisar" | "halaman" | "katalog" | "akses";
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Ringkasan", group: "ikhtisar", icon: LayoutDashboard },
  { id: "hero", label: "Beranda (Hero)", group: "halaman", icon: HomeIcon },
  {
    id: "product-landing",
    label: "Halaman Produk",
    group: "halaman",
    icon: Globe,
  },
  {
    id: "about",
    label: "Tentang Kami & Brand",
    group: "halaman",
    icon: Building2,
  },
  { id: "policy", label: "Kebijakan & Legal", group: "halaman", icon: ShieldCheck },
  { id: "products", label: "Produk & Lisensi", group: "katalog", icon: Layers },
  {
    id: "partnership",
    label: "Kemitraan & Mitra",
    group: "katalog",
    icon: Handshake,
  },
  {
    id: "documentation",
    label: "Pustaka & Karya",
    group: "katalog",
    icon: BookOpen,
  },
  { id: "profile", label: "Akun, Tim & Sesi", group: "akses", icon: UserCircle2 },
];

export default function OfficeDashboardPage() {
  const { cms, saving, refreshCms, saveCms, resetCms } = useSiteCMS();
  const [activeTab, setActiveTab] = useState<OfficeTab>("overview");
  const [focusedProductId, setFocusedProductId] = useState<string | undefined>(
    undefined
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<OfficeSessionInfo | null>(
    null
  );
  const [toast, setToast] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    refreshCms();
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: OfficeSessionInfo | null) => {
        if (data?.authenticated) {
          setSessionInfo(data);
        }
      })
      .catch(() => {});
  }, [refreshCms]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      const isOfficeHost = window.location.host.startsWith("office.");
      window.location.assign(isOfficeHost ? "/login" : "/office/login");
    }
  };

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSave = async (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => {
    const res = await saveCms(patch, log);
    if (res.ok) {
      showToast("ok", `Tersimpan & sinkron ke landing page (${log.module}).`);
    } else {
      showToast("err", res.error || "Gagal menyimpan perubahan.");
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        "Kembalikan seluruh data CMS ke pengaturan bawaan Helvetecha?"
      )
    ) {
      return;
    }
    const res = await resetCms();
    if (res.ok) {
      showToast("ok", "Seluruh data CMS dikembalikan ke default.");
    } else {
      showToast("err", res.error || "Gagal mereset.");
    }
  };

  const getMainSiteUrl = () => {
    if (typeof window === "undefined") return "http://localhost:3000";
    const { protocol, host } = window.location;
    if (host.startsWith("office.")) {
      return `${protocol}//${host.replace(/^office\./, "")}`;
    }
    return "/";
  };

  const currentNav =
    SIDEBAR_ITEMS.find((i) => i.id === activeTab) || SIDEBAR_ITEMS[0];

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

  const renderNavButtons = () => (
    <div className="space-y-5">
      {(
        [
          { key: "ikhtisar", title: "Ikhtisar" },
          { key: "halaman", title: "Halaman Situs" },
          { key: "katalog", title: "Katalog & Pustaka" },
          { key: "akses", title: "Akses & Keamanan" },
        ] as const
      ).map((group) => (
        <div key={group.key} className="space-y-1">
          <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
            {group.title}
          </p>
          {SIDEBAR_ITEMS.filter((i) => i.group === group.key).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:bg-[#F4F4F2] hover:text-zinc-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-emerald-400" : "text-zinc-400"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-dvh studio-canvas-bg text-zinc-900 flex">
      {/* Desktop Light Swiss Sidebar */}
      <aside className="hidden lg:flex w-68 shrink-0 flex-col justify-between bg-white border-r border-zinc-200/90 sticky top-0 h-dvh p-5">
        <div className="space-y-7 overflow-y-auto editorial-scroll pr-1">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tighter text-zinc-900">
                {cms.brand.wordmarkPrefix}
                <span className="text-emerald-600">
                  {cms.brand.wordmarkAccent}
                </span>
                .
              </span>
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                OFFICE
              </span>
            </div>
          </div>

          {renderNavButtons()}
        </div>

        {/* Bottom Admin Profile Card */}
        <div className="pt-4 border-t border-zinc-100 space-y-3">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#F7F7F5] hover:bg-emerald-50/70 border border-zinc-200/80 transition-colors cursor-pointer text-left"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {cms.userProfile.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-zinc-900 truncate">
                {cms.userProfile.name}
              </p>
              <p className="text-[10px] text-zinc-500 truncate">
                {cms.userProfile.role}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={getMainSiteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              <span>Landing Page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Keluar dari Helvetecha Office"
              aria-label="Keluar dari Helvetecha Office"
              className="inline-flex items-center justify-center p-2.5 rounded-full bg-[#F4F4F2] hover:bg-rose-50 border border-zinc-200 hover:border-rose-300 text-zinc-600 hover:text-rose-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Office Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 rounded-xl bg-[#F4F4F2] border border-zinc-200 text-zinc-800 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-zinc-900">
                {currentNav.label}
              </h1>
              <p className="font-mono text-[10px] text-zinc-400">
                Helvetecha Office · {cms.brand.legalName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:text-rose-700 text-xs font-semibold text-zinc-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>

            <a
              href={getMainSiteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              <span>Preview Live</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {loggingOut ? "Keluar..." : "Keluar"}
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden bg-zinc-950/30 flex">
            <div className="w-72 bg-white h-full p-5 flex flex-col justify-between shadow-2xl">
              <div className="space-y-6 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold tracking-tighter text-zinc-900">
                    {cms.brand.wordmarkPrefix}
                    <span className="text-emerald-600">
                      {cms.brand.wordmarkAccent}
                    </span>
                    .
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="p-2 rounded-full bg-[#F4F4F2] text-zinc-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renderNavButtons()}
              </div>
            </div>
            <div className="flex-1" onClick={() => setMobileNavOpen(false)} />
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50">
            <div
              className={`flex items-center gap-2.5 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold shadow-xl ${
                toast.type === "ok"
                  ? "bg-zinc-900 text-white"
                  : "bg-rose-600 text-white"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toast.text}</span>
            </div>
          </div>
        )}

        {/* Content Viewport — Wide Full-Span Executive Workspace */}
        <main
          className={`flex-1 w-full max-w-[1560px] mx-auto px-5 sm:px-8 lg:px-10 ${
            activeTab === "product-landing"
              ? "py-5 lg:py-6 pb-5"
              : "py-7 sm:py-9 pb-20"
          }`}
        >
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Executive Welcome Banner */}
              <section className="rounded-[1.75rem] bg-zinc-900 p-7 sm:p-9 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_24px_56px_-20px_rgba(24,24,27,0.35)]">
                <div className="space-y-2 max-w-xl">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400">
                    Helvetecha Office · Content Management System
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em]">
                    Selamat datang, {cms.userProfile.name}
                  </h2>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    Kelola seluruh halaman situs, katalog produk &amp; lisensi,
                    kemitraan, pustaka dokumen, hingga keamanan sesi dan tim
                    dari satu ruang kendali terstruktur.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab("products")}
                    className="px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    Kelola Produk &amp; Lisensi
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("hero")}
                    className="px-5 py-3 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Edit Beranda
                  </button>
                </div>
              </section>

              {/* KPI Grid */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => setActiveTab(kpi.tab)}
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
                    <p className="text-xs text-zinc-500 mt-1.5 truncate">
                      {kpi.sub}
                    </p>
                  </button>
                ))}
              </section>

              {/* Quick Module Directory + Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 rounded-[1.5rem] bg-white border border-zinc-200/90 p-6 space-y-4">
                  <h3 className="text-base font-bold text-zinc-900">
                    Akses Cepat Bagian Dashboard
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SIDEBAR_ITEMS.filter((i) => i.id !== "overview").map(
                      (mod) => {
                        const Icon = mod.icon;
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => setActiveTab(mod.id)}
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
                      onClick={() => setActiveTab("profile")}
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
          )}

          {activeTab === "hero" && (
            <HeroCMSModule
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "product-landing" && (
            <ProductLandingCMSModule
              key={`${cms.updatedAt}-${focusedProductId || "all"}`}
              cms={cms}
              saving={saving}
              initialProductId={focusedProductId}
              onSave={handleSave}
            />
          )}

          {activeTab === "products" && (
            <ProductsAndVideosModule
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
              onOpenLandingEditor={(productId) => {
                setFocusedProductId(productId);
                setActiveTab("product-landing");
              }}
            />
          )}

          {activeTab === "partnership" && (
            <PartnershipModule
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "documentation" && (
            <DocumentationModule
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "policy" && (
            <PolicyAndLegalModule
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "about" && (
            <AboutAndIdentityModule
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "profile" && (
            <UserProfileModule
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
              sessionInfo={sessionInfo}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}
