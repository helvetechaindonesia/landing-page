"use client";

import Image from "next/image";
import { ArrowUpRight, LogOut, X } from "lucide-react";
import type { BrandIdentityCMS, OfficeRole } from "@/domain/types";
import {
  OFFICE_SIDEBAR_GROUPS,
  OFFICE_SIDEBAR_ITEMS,
  type OfficeTab,
} from "@/features/office/shared/types";

interface SidebarProfileCardData {
  name: string;
  role: string;
  access?: OfficeRole;
  avatarUrl?: string;
}

interface OfficeSidebarProps {
  brand: BrandIdentityCMS;
  activeProfile: SidebarProfileCardData;
  activeTab: OfficeTab;
  unreadEmailCount?: number;
  mobileNavOpen: boolean;
  loggingOut: boolean;
  onOpenMainSite: () => void;
  onSelectTab: (tab: OfficeTab) => void;
  onCloseMobileNav: () => void;
  onLogout: () => void;
}

export default function OfficeSidebar({
  brand,
  activeProfile,
  activeTab,
  unreadEmailCount = 0,
  mobileNavOpen,
  loggingOut,
  onOpenMainSite,
  onSelectTab,
  onCloseMobileNav,
  onLogout,
}: OfficeSidebarProps) {
  const renderNavButtons = () => (
    <div className="space-y-5">
      {OFFICE_SIDEBAR_GROUPS.map((group) => (
        <div key={group.key} className="space-y-1">
          <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
            {group.title}
          </p>
          {OFFICE_SIDEBAR_ITEMS.filter((i) => i.group === group.key).map(
            (item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const showUnread = item.id === "email" && unreadEmailCount > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobileNav();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-600 hover:bg-[#F4F4F2] hover:text-zinc-900"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-emerald-400" : "text-zinc-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {showUnread && (
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        active
                          ? "bg-emerald-500 text-white"
                          : "bg-emerald-600 text-white"
                      }`}
                    >
                      {unreadEmailCount > 99 ? "99+" : unreadEmailCount}
                    </span>
                  )}
                </button>
              );
            }
          )}
        </div>
      ))}
    </div>
  );

  const initials = (activeProfile.name || "HV")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <aside className="hidden lg:flex w-68 shrink-0 flex-col justify-between bg-white border-r border-zinc-200/90 sticky top-0 h-dvh p-5">
        <div className="space-y-6 overflow-y-auto editorial-scroll pr-1">
          <div className="flex items-center justify-between px-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tighter text-zinc-900">
                {brand.wordmarkPrefix}
                <span className="text-emerald-600">{brand.wordmarkAccent}</span>
                .
              </span>
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                OFFICE
              </span>
            </div>
          </div>

          {renderNavButtons()}
        </div>

        {/* Live Bottom-Left Profile Card (Synced with Foto Profil, Nama, Jabatan & Role) */}
        <div className="pt-4 border-t border-zinc-100 space-y-3">
          <button
            type="button"
            onClick={() => onSelectTab("profile")}
            className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#F7F7F5] hover:bg-emerald-50/70 border border-zinc-200/80 transition-colors cursor-pointer text-left"
          >
            <div className="relative w-10 h-10 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden border border-white shadow-xs">
              {activeProfile.avatarUrl ? (
                <Image
                  key={activeProfile.avatarUrl}
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.name}
                  fill
                  unoptimized
                  sizes="40px"
                  className="object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-zinc-900 truncate">
                  {activeProfile.name}
                </p>
                {activeProfile.access && (
                  <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 shrink-0">
                    {activeProfile.access}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                {activeProfile.role}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenMainSite}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Landing Page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onLogout}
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

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-zinc-950/30 flex">
          <div className="w-72 bg-white h-full p-5 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold tracking-tighter text-zinc-900">
                  {brand.wordmarkPrefix}
                  <span className="text-emerald-600">
                    {brand.wordmarkAccent}
                  </span>
                  .
                </span>
                <button
                  type="button"
                  onClick={onCloseMobileNav}
                  aria-label="Tutup menu navigasi"
                  className="p-2 rounded-full bg-[#F4F4F2] text-zinc-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavButtons()}
            </div>
          </div>
          <div className="flex-1" onClick={onCloseMobileNav} />
        </div>
      )}
    </>
  );
}
