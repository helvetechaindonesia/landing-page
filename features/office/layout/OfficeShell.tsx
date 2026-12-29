"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { supabaseBrowser } from "@/database/client";
import { DB_TABLES } from "@/database/tables";
import type { SiteCMSData } from "@/domain/types";
import {
  OFFICE_SIDEBAR_ITEMS,
  type OfficeTab,
} from "@/features/office/shared/types";
import OfficeDesktopOnlyNotice from "@/features/office/shared/OfficeDesktopOnlyNotice";
import { buildMainSiteUrl } from "@/services/product.service";
import { useSiteCMS } from "@/state/cms-context";
import { useOfficeSession } from "@/state/use-office-session";
import OfficeOverview from "./OfficeOverview";
import OfficeSidebar from "./OfficeSidebar";
import OfficeTopbar from "./OfficeTopbar";

function WorkspaceLoader() {
  return (
    <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-8 animate-pulse space-y-4">
      <div className="h-5 w-48 rounded-lg bg-zinc-200/80" />
      <div className="h-3 w-80 rounded-lg bg-zinc-100" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="h-28 rounded-2xl bg-[#F7F7F5]" />
        <div className="h-28 rounded-2xl bg-[#F7F7F5]" />
      </div>
    </div>
  );
}

const AboutIdentityEditor = dynamic(
  () => import("@/features/office/about/AboutIdentityEditor"),
  { loading: () => <WorkspaceLoader /> }
);
const AccountWorkspace = dynamic(
  () => import("@/features/office/account/AccountWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const DocumentationWorkspace = dynamic(
  () => import("@/features/office/documents/DocumentationWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const EmailWorkspace = dynamic(
  () => import("@/features/office/email/EmailWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const HeroCMSWorkspace = dynamic(
  () => import("@/features/office/hero/HeroCMSWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const PartnershipWorkspace = dynamic(
  () => import("@/features/office/partnership/PartnershipWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const PolicyWorkspace = dynamic(
  () => import("@/features/office/policy/PolicyWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const ProductLandingCMSWorkspace = dynamic(
  () => import("@/features/office/product-landing-cms/ProductLandingCMSWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const ProductsWorkspace = dynamic(
  () => import("@/features/office/products/ProductsWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);
const TeamWorkspace = dynamic(
  () => import("@/features/office/team/TeamWorkspace"),
  { loading: () => <WorkspaceLoader /> }
);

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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
      .channel("helvetecha-office-live-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB_TABLES.OFFICE_EMAILS },
        () => {
          void loadUnread();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB_TABLES.SITE_SETTINGS },
        () => {
          void refreshCms();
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

  // Live synced active profile for bottom-left sidebar card & welcome banner (Point 4)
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

  return (
    <>
      <OfficeDesktopOnlyNotice />
      <div className="hidden lg:flex min-h-dvh studio-canvas-bg text-zinc-900">
      {/* Single-Device Auto-Logout Warning Modal (Point 8) */}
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
              className="w-full py-3 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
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
        mobileNavOpen={mobileNavOpen}
        loggingOut={loggingOut}
        onOpenMainSite={handleOpenMainSite}
        onSelectTab={setActiveTab}
        onCloseMobileNav={() => setMobileNavOpen(false)}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <OfficeTopbar
          title={currentNav.label}
          legalName={cms.brand.legalName}
          saving={saving}
          loggingOut={loggingOut}
          onOpenMainSite={handleOpenMainSite}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onReset={handleReset}
          onLogout={logout}
        />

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

        <main
          className={`flex-1 w-full max-w-[1560px] mx-auto px-5 sm:px-8 lg:px-10 ${
            isEdgeToEdgeTab ? "py-5 lg:py-6 pb-5" : "py-7 sm:py-9 pb-20"
          }`}
        >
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
            <HeroCMSWorkspace
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "product-landing" && (
            <ProductLandingCMSWorkspace
              key={`${cms.updatedAt}-${focusedProductId || "all"}`}
              cms={cms}
              saving={saving}
              initialProductId={focusedProductId}
              onSave={handleSave}
            />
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
            <PartnershipWorkspace
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "documentation" && (
            <DocumentationWorkspace
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "policy" && (
            <PolicyWorkspace
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
          )}

          {activeTab === "about" && (
            <AboutIdentityEditor
              key={cms.updatedAt}
              cms={cms}
              saving={saving}
              onSave={handleSave}
            />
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
    </div>
    </>
  );
}
