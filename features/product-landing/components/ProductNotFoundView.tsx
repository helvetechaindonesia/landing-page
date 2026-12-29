"use client";

import { ArrowLeft } from "lucide-react";
import type { BrandIdentityCMS, DigitalProduct } from "@/domain/types";
import BrandLogo from "@/features/shared/BrandLogo";

interface ProductNotFoundViewProps {
  slug: string;
  brand: BrandIdentityCMS;
  products: DigitalProduct[];
  onBackToMain: () => void;
  onSelectProduct: (slug: string) => void;
}

export default function ProductNotFoundView({
  slug,
  brand,
  products,
  onBackToMain,
  onSelectProduct,
}: ProductNotFoundViewProps) {
  return (
    <div className="min-h-dvh studio-canvas-bg text-zinc-900 flex flex-col justify-between px-6 sm:px-10 py-8">
      <header className="w-full max-w-[1380px] mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToMain}
          aria-label="Kembali ke Helvetecha"
          className="cursor-pointer flex items-center"
        >
          <BrandLogo brand={brand} size="md" />
        </button>
        <button
          type="button"
          onClick={onBackToMain}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-zinc-200 hover:border-zinc-900 text-xs font-semibold text-zinc-700 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Helvetecha</span>
        </button>
      </header>

      <main className="max-w-xl mx-auto text-center space-y-5">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-zinc-900">
          Lini produk &ldquo;{slug}&rdquo; belum terdaftar.
        </h1>
        <p className="text-sm text-zinc-600">
          Pilih salah satu Product Line resmi Helvetecha di bawah ini atau
          kembali ke situs utama.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {products.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProduct(p.id)}
              className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {p.title}
            </button>
          ))}
        </div>
      </main>

      <footer className="w-full max-w-[1380px] mx-auto text-right">
        <span className="text-[11px] text-zinc-500">
          © {new Date().getFullYear()} {brand.legalName}.
        </span>
      </footer>
    </div>
  );
}
