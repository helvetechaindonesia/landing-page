"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Monitor } from "lucide-react";
import { supabaseBrowser } from "@/database/client";
import { DB_TABLES } from "@/database/tables";
import type { SiteCMSData } from "@/domain/types";
import AboutIdentityEditor from "@/features/office/about/AboutIdentityEditor";
import AccountWorkspace from "@/features/office/account/AccountWorkspace";
import DocumentationWorkspace from "@/features/office/documents/DocumentationWorkspace";
import EmailWorkspace from "@/features/office/email/EmailWorkspace";
import HeroCMSWorkspace from "@/features/office/hero/HeroCMSWorkspace";
import PartnershipWorkspace from "@/features/office/partnership/PartnershipWorkspace";
import PolicyWorkspace from "@/features/office/policy/PolicyWorkspace";
import ProductLandingCMSWorkspace from "@/features/office/product-landing-cms/ProductLandingCMSWorkspace";
import ProductsWorkspace from "@/features/office/products/ProductsWorkspace";
import {
  OFFICE_DESKTOP_ONLY_TABS,
  OFFICE_SIDEBAR_ITEMS,
  type OfficeTab,
} from "@/features/office/shared/types";
import TeamWorkspace from "@/features/office/team/TeamWorkspace";
import { buildMainSiteUrl } from "@/services/product.service";
import { useSiteCMS } from "@/state/cms-context";
import { useOfficeSession } from "@/state/use-office-session";
import OfficeMobileDock from "./OfficeMobileDock";
import OfficeOverview from "./OfficeOverview";
import OfficeSidebar from "./OfficeSidebar";
import OfficeTopbar from "./OfficeTopbar";

export default function OfficeShell() {
  const { cms, saving, refreshCms, saveCms, resetCms } = useSiteCMS();
  const {
    sessionInfo,
    loggingOut,
    kickedNotice,
    refreshSession,
    logout,
    redirectToLogin,
  } = useOfficeSession();
  const [activeTab, setActiveTab] = useState<OfficeTab>("overview");
  const [focusedProductId, setFocusedProductId] = useState<string | undefined>(
    undefined
  );
  const [unreadEmailCount, setUnreadEmailCount] = useState(0);
  const [toast, setToast] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const loadUnread = async () => {
      try {
        const res = await fetch("/api/emails?folder=inbox", {
          cache: "no-store",
        });
        if (!res.ok || !active) return;
        const json = (await res.json()) as {
          ok: boolean;
          unreadInboxCount?: number;
        };
        if (active && json.ok && typeof json.unreadInboxCount === "number") {
          setUnreadEmailCount(json.unreadInboxCount);
        }
      } catch {
        // Ignore transient errors
      }
    };

    void refreshCms();
    void loadUnread();

    const channel = supabaseBrowser
      .channel("helvetecha-office-unread-counter")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB_TABLES.OFFICE_EMAILS },
        () => {
          void loadUnread();
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabaseBrowser.removeChannel(channel);
    };
  }, [refreshCms]);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3800);
  }, []);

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

  const handleOpenMainSite = () => {
    window.open(buildMainSiteUrl(), "_blank", "noopener,noreferrer");
  };

  const currentNav =
    OFFICE_SIDEBAR_ITEMS.find((i) => i.id === activeTab) ||
    OFFICE_SIDEBAR_ITEMS[0];

  const activeProfile = {
    name: sessionInfo?.user?.fullName || cms.userProfile.name,
    role: sessionInfo?.user?.role || cms.userProfile.role,
    access: sessionInfo?.user?.access || "Owner",
    avatarUrl:
      sessionInfo?.user?.avatarUrl !== undefined
        ? sessionInfo.user.avatarUrl
        : cms.userProfile.avatarUrl,
  };

  const isEdgeToEdgeTab =
    activeTab === "product-landing" || activeTab === "email";
  const isDesktopOnlyTab = OFFICE_DESKTOP_ONLY_TABS.has(activeTab);

  return (
    <div className="min-h-dvh studio-canvas-bg text-zinc-900 flex">
      {/* Single-Device Auto-Logout Warning Modal */}
      {kickedNotice && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-[1.75rem] bg-white border border-amber-200 p-7 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-zinc-900">
              Sesi Diakhiri Otomatis
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              {kickedNotice}
            </p>
            <button
              type="button"
              onClick={() => redirectToLogin("session_replaced")}
              className="w-full min-h-[46px] py-3 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              Ke Halaman Login Sekarang
            </button>
          </div>
        </div>
      )}

      <OfficeSidebar
        brand={cms.brand}
        activeProfile={activeProfile}
        activeTab={activeTab}
        unreadEmailCount={unreadEmailCount}
        loggingOut={loggingOut}
        onOpenMainSite={handleOpenMainSite}
        onSelectTab={setActiveTab}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <OfficeTopbar
          title={currentNav.label}
          legalName={cms.brand.legalName}
          wordmarkPrefix={cms.brand.wordmarkPrefix}
          wordmarkAccent={cms.brand.wordmarkAccent}
          activeUserName={activeProfile.name}
          activeAvatarUrl={activeProfile.avatarUrl}
          saving={saving}
          loggingOut={loggingOut}
          onOpenMainSite={handleOpenMainSite}
          onSelectProfile={() => setActiveTab("profile")}
          onReset={handleReset}
          onLogout={logout}
        />

        {toast && (
          <div className="fixed bottom-24 lg:bottom-6 right-4 lg:right-6 left-4 sm:left-auto z-50">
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

        <main
          className={`flex-1 w-full max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-10 ${
            isEdgeToEdgeTab
              ? "py-4 lg:py-6 pb-24 lg:pb-5"
              : "py-5 sm:py-8 lg:py-9 pb-24 lg:pb-20"
          }`}
        >
          {/* Desktop-Only CMS Guard for Mobile Viewports */}
          {isDesktopOnlyTab && (
            <div className="lg:hidden rounded-[1.75rem] bg-white border border-zinc-200/90 p-7 text-center space-y-4 shadow-xs my-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4F4F2] border border-zinc-200 text-emerald-700 flex items-center justify-center mx-auto">
                <Monitor className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                  Khusus Tampilan Desktop
                </span>
                <h2 className="text-lg font-bold text-zinc-900">
                  Editor {currentNav.label}
                </h2>
                <p className="text-xs text-zinc-500 leading-relaxed max-w-xs mx-auto">
                  Modul penyuntingan CMS ini dioptimalkan untuk layar desktop
                  agar pengaturan layout dan media tetap presisi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Kembali ke Ringkasan
              </button>
            </div>
          )}

          {activeTab === "overview" && (
            <OfficeOverview
              cms={cms}
              activeUserName={activeProfile.name}
              onSelectTab={setActiveTab}
            />
          )}

          {activeTab === "email" && (
            <EmailWorkspace
              onNotify={showToast}
              onUnreadChange={setUnreadEmailCount}
            />
          )}

          {activeTab === "hero" && (
            <div className="hidden lg:block">
              <HeroCMSWorkspace
                key={cms.updatedAt}
                cms={cms}
                saving={saving}
                onSave={handleSave}
              />
            </div>
          )}

          {activeTab === "product-landing" && (
            <div className="hidden lg:block">
              <ProductLandingCMSWorkspace
                key={`${cms.updatedAt}-${focusedProductId || "all"}`}
                cms={cms}
                saving={saving}
                initialProductId={focusedProductId}
                onSave={handleSave}
              />
            </div>
          )}

          {activeTab === "products" && (
            <ProductsWorkspace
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
            <div className="hidden lg:block">
              <PartnershipWorkspace
                key={cms.updatedAt}
                cms={cms}
                saving={saving}
                onSave={handleSave}
              />
            </div>
          )}

          {activeTab === "documentation" && (
            <div className="hidden lg:block">
              <DocumentationWorkspace
                key={cms.updatedAt}
                cms={cms}
                saving={saving}
                onSave={handleSave}
              />
            </div>
          )}

          {activeTab === "policy" && (
            <div className="hidden lg:block">
              <PolicyWorkspace
                key={cms.updatedAt}
                cms={cms}
                saving={saving}
                onSave={handleSave}
              />
            </div>
          )}

          {activeTab === "about" && (
            <div className="hidden lg:block">
              <AboutIdentityEditor
                key={cms.updatedAt}
                cms={cms}
                saving={saving}
                onSave={handleSave}
              />
            </div>
          )}

          {activeTab === "profile" && (
            <AccountWorkspace
              key={`${cms.updatedAt}-${sessionInfo?.user?.id || "anon"}-${sessionInfo?.user?.avatarUrl || ""}`}
              cms={cms}
              sessionInfo={sessionInfo}
              onLogout={logout}
              onPasswordChanged={() => redirectToLogin("password_changed")}
              onProfileSaved={async () => {
                await Promise.all([refreshSession(), refreshCms()]);
              }}
              onNotify={showToast}
            />
          )}

          {activeTab === "team" && (
            <TeamWorkspace
              currentUserEmail={sessionInfo?.user?.email}
              onNotify={showToast}
              onRefreshCms={refreshCms}
            />
          )}
        </main>
      </div>

      <OfficeMobileDock
        activeTab={activeTab}
        unreadEmailCount={unreadEmailCount}
        onSelectTab={setActiveTab}
      />
    </div>
  );
}
