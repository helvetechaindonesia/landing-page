"use client";

import type { BrandIdentityCMS } from "@/domain/types";
import ConsultMenu from "@/features/landing/components/ConsultMenu";

interface ProductLandingHeaderProps {
  brand: BrandIdentityCMS;
  productTitle: string;
  showPricing: boolean;
  onBackToMain: () => void;
}

export default function ProductLandingHeader({
  brand,
  productTitle,
  showPricing,
  onBackToMain,
}: ProductLandingHeaderProps) {
  const navItems = [
    { href: "#ikhtisar", label: "Ikhtisar" },
    { href: "#kapabilitas", label: "Fitur" },
    { href: "#skenario", label: "Skenario" },
    ...(showPricing ? [{ href: "#harga", label: "Harga" }] : []),
    { href: "#lisensi", label: "Lisensi" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F4F4F2]/92 backdrop-blur-md border-b border-zinc-200/80 pwa-safe-top">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 h-14 sm:h-16 lg:h-[4.5rem] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToMain}
            aria-label="Kembali ke situs utama Helvetecha"
            className="text-lg sm:text-2xl font-bold tracking-tighter text-zinc-900 hover:opacity-80 transition-opacity cursor-pointer shrink-0"
          >
            {brand.wordmarkPrefix}
            <span className="text-emerald-600">{brand.wordmarkAccent}</span>.
          </button>
          <span className="text-zinc-300 font-light">/</span>
          <span className="text-sm sm:text-lg font-bold tracking-tight text-zinc-900 truncate">
            {productTitle}
          </span>
        </div>

        <nav
          aria-label="Navigasi halaman produk"
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-white/80 border border-zinc-200/90"
        >
          {navItems.map((nav) => (
            <a
              key={nav.href}
              href={nav.href}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-[#F4F4F2] transition-colors"
            >
              {nav.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <ConsultMenu />
        </div>
      </div>

      {/* Mobile PWA Horizontal Section Pills */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="lg:hidden border-t border-zinc-200/60 bg-white/80 backdrop-blur-md px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
      >
        {navItems.map((nav) => (
          <a
            key={nav.href}
            href={nav.href}
            className="px-3.5 py-1.5 rounded-full bg-[#F4F4F2] border border-zinc-200/80 text-xs font-semibold text-zinc-700 hover:bg-zinc-900 hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            {nav.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
