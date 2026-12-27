import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import ServiceLevelAgreement from "@/components/legal/sla";

export default function SlaPage() {
  return (
    <main className="min-h-dvh studio-canvas-bg text-zinc-900 font-sans">
      <Navbar />
      <div className="max-w-4xl mx-auto px-5 sm:px-6 pt-28 pb-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-white border border-zinc-200/90 text-xs font-semibold text-zinc-700 hover:border-emerald-500/50 hover:text-emerald-700 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>
        <ServiceLevelAgreement />
      </div>
    </main>
  );
}
