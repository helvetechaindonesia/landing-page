"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useSiteCMS } from "@/state/cms-context";
import PublicNavbar from "./PublicNavbar";

interface PublicPageShellProps {
  maxWidthClass?: string;
  children: React.ReactNode;
}

export default function PublicPageShell({
  maxWidthClass = "max-w-4xl",
  children,
}: PublicPageShellProps) {
  const { cms } = useSiteCMS();

  return (
    <main className="min-h-dvh studio-canvas-bg text-zinc-900 font-sans flex flex-col">
      <PublicNavbar />

      <div
        className={`flex-1 w-full ${maxWidthClass} mx-auto px-4 sm:px-8 pt-24 sm:pt-28 pb-16 pwa-safe-bottom`}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-white border border-zinc-200/90 text-xs font-semibold text-zinc-700 hover:border-emerald-500/50 hover:text-emerald-700 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>

        {children}

        <footer className="mt-14 pt-6 border-t border-zinc-200/80 text-right">
          <span className="text-[11px] text-zinc-500">
            © {new Date().getFullYear()} {cms.brand.legalName}. Seluruh hak
            cipta dilindungi.
          </span>
        </footer>
      </div>
    </main>
  );
}
