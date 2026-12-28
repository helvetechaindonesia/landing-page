"use client";

import {
  BookOpen,
  Handshake,
  Home as HomeIcon,
  Layers,
  ShieldCheck,
} from "lucide-react";
import type { SheetTab } from "@/domain/types";

interface MobileAppDockProps {
  activeTab: SheetTab | null;
  onSelectTab: (tab: SheetTab | null) => void;
}

const DOCK_ITEMS: {
  id: SheetTab | null;
  label: string;
  icon: typeof HomeIcon;
}[] = [
  { id: null, label: "Beranda", icon: HomeIcon },
  { id: "produk", label: "Produk", icon: Layers },
  { id: "partnership", label: "Partner", icon: Handshake },
  { id: "kebijakan", label: "Kebijakan", icon: ShieldCheck },
  { id: "dokumentasi", label: "Pustaka", icon: BookOpen },
];

export default function MobileAppDock({
  activeTab,
  onSelectTab,
}: MobileAppDockProps) {
  return (
    <nav
      aria-label="Navigasi Aplikasi Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 pwa-dock border-t border-zinc-200/85 px-2 pt-2 pwa-safe-bottom"
    >
      <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-2xl transition-colors cursor-pointer"
            >
              <span
                className={`w-10 h-7 rounded-full flex items-center justify-center transition-colors ${
                  isActive
                    ? "bg-zinc-900 text-emerald-400 shadow-xs"
                    : "text-zinc-500"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={isActive ? 2.2 : 1.9} />
              </span>
              <span
                className={`text-[10px] leading-none tracking-tight ${
                  isActive
                    ? "font-bold text-zinc-900"
                    : "font-medium text-zinc-500"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
