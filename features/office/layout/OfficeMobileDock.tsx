"use client";

import {
  OFFICE_MOBILE_ITEMS,
  type OfficeTab,
} from "@/features/office/shared/types";

interface OfficeMobileDockProps {
  activeTab: OfficeTab;
  unreadEmailCount?: number;
  onSelectTab: (tab: OfficeTab) => void;
}

export default function OfficeMobileDock({
  activeTab,
  unreadEmailCount = 0,
  onSelectTab,
}: OfficeMobileDockProps) {
  return (
    <nav
      aria-label="Navigasi Mobile Helvetecha Office"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 pwa-dock border-t border-zinc-200/85 px-2 pt-2 pwa-safe-bottom"
    >
      <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
        {OFFICE_MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showBadge = item.id === "email" && unreadEmailCount > 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? "page" : undefined}
              className="relative flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-2xl transition-colors cursor-pointer"
            >
              <span
                className={`relative w-10 h-7 rounded-full flex items-center justify-center transition-colors ${
                  isActive
                    ? "bg-zinc-900 text-emerald-400 shadow-xs"
                    : "text-zinc-500"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={isActive ? 2.2 : 1.9} />
                {showBadge && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white font-mono text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                    {unreadEmailCount > 9 ? "9+" : unreadEmailCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[10px] leading-none tracking-tight ${
                  isActive
                    ? "font-bold text-zinc-900"
                    : "font-medium text-zinc-500"
                }`}
              >
                {item.mobileLabel || item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
