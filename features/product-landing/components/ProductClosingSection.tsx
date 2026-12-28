"use client";

import { Mail, MessageCircle } from "lucide-react";
import type { DigitalProduct, ProductLandingCMS } from "@/domain/types";

export function ProductFooterSwitcher({
  currentProductId,
  allProducts,
  legalName,
  onSelectProduct,
}: {
  currentProductId: string;
  allProducts: DigitalProduct[];
  legalName: string;
  onSelectProduct: (slug: string) => void;
}) {
  return (
    <footer className="border-t border-zinc-200/90 mt-10 pb-24 md:pb-0">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-7 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mr-1">
            Product Line:
          </span>
          {allProducts.map((p) => {
            const isCurrent = p.id === currentProductId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProduct(p.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isCurrent
                    ? "bg-zinc-900 text-white"
                    : "bg-white border border-zinc-200 text-zinc-600 hover:border-emerald-600 hover:text-emerald-700"
                }`}
              >
                {p.title}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] text-zinc-500 text-right">
          © {new Date().getFullYear()} {legalName}. Seluruh hak cipta
          dilindungi.
        </span>
      </div>
    </footer>
  );
}

interface ProductClosingSectionProps {
  product: DigitalProduct;
  profile: ProductLandingCMS;
  waProductUrl: string;
  emailProductUrl: string;
}

export default function ProductClosingSection({
  product,
  profile,
  waProductUrl,
  emailProductUrl,
}: ProductClosingSectionProps) {
  return (
    <section className="rounded-[2rem] bg-zinc-900 p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_24px_60px_-20px_rgba(24,24,27,0.42)]">
      <div className="space-y-2 max-w-xl">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight">
          {profile.closingHeadline}
        </h2>
        <p className="text-sm text-zinc-300 leading-relaxed">
          {profile.closingDescription}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
        <a
          href={waProductUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Pesan {product.title}</span>
        </a>
        <a
          href={emailProductUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs sm:text-sm font-semibold transition-colors"
        >
          <Mail className="w-4 h-4" />
          <span>Kirim Email</span>
        </a>
      </div>
    </section>
  );
}
