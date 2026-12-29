"use client";

import { ArrowLeft, Monitor } from "lucide-react";
import { buildMainSiteUrl } from "@/services/product.service";
import { useSiteCMS } from "@/state/cms-context";

export default function OfficeDesktopOnlyNotice() {
  const { cms } = useSiteCMS();

  const handleBackToMainSite = () => {
    window.location.assign(buildMainSiteUrl());
  };

  return (
    <div className="lg:hidden min-h-dvh studio-canvas-bg text-zinc-900 flex flex-col justify-between p-6">
      <header className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tighter text-zinc-900">
            {cms.brand.wordmarkPrefix}
            <span className="text-emerald-600">{cms.brand.wordmarkAccent}</span>
            .
          </span>
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
            OFFICE
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-sm rounded-[2rem] bg-white border border-zinc-200/95 p-7 shadow-[0_24px_60px_-24px_rgba(24,24,27,0.16)] text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
            <Monitor className="w-7 h-7" strokeWidth={1.8} />
          </div>

          <div className="space-y-2">
            <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-[#F4F4F2] border border-zinc-200 text-zinc-600">
              Tampilan Desktop Diperlukan
            </span>
            <h1 className="text-xl font-bold tracking-[-0.025em] text-zinc-900 leading-snug">
              Helvetecha Office Hanya Dapat Diakses via Desktop
            </h1>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Ruang kendali CMS, manajemen produk, email, dan administrasi tim
              dirancang khusus untuk layar laptop atau komputer desktop agar
              pengelolaan tetap presisi.
            </p>
          </div>

          <button
            type="button"
            onClick={handleBackToMainSite}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Situs Utama</span>
          </button>
        </div>
      </main>

      <footer className="pb-2 text-right">
        <span className="text-[11px] text-zinc-500">
          © {new Date().getFullYear()} {cms.brand.legalName}.
        </span>
      </footer>
    </div>
  );
}
