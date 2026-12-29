"use client";

import { BookOpen, Handshake, Layers, ShieldCheck } from "lucide-react";
import type { SheetTab } from "@/domain/types";

interface MobileBottomNavProps {
  activeTab: SheetTab | null;
  onSelectTab: (tab: SheetTab) => void;
}

const BOTTOM_NAV_ITEMS: {
  id: SheetTab;
  label: string;
  icon: typeof Layers;
}[] = [
  { id: "produk", label: "Produk", icon: Layers },
  { id: "partnership", label: "Partnership", icon: Handshake },
  { id: "kebijakan", label: "Kebijakan", icon: ShieldCheck },
  { id: "dokumentasi", label: "Dokumentasi", icon: BookOpen },
];

export default function MobileBottomNav({
  activeTab,
  onSelectTab,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navigasi Bawah Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-[60] bg-white/95 backdrop-blur-xl border-t border-zinc-200/90 shadow-[0_-10px_30px_-14px_rgba(24,24,27,0.14)] px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-2xl transition-colors cursor-pointer"
            >
              <span
                className={`w-10 h-7 rounded-full flex items-center justify-center transition-colors ${
                  isActive
                    ? "bg-zinc-900 text-emerald-400 shadow-xs"
                    : "text-zinc-600"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={isActive ? 2.2 : 1.9} />
              </span>
              <span
                className={`text-[10px] leading-none tracking-tight whitespace-nowrap ${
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
