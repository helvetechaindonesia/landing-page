"use client";

import Navbar from '@/components/layout/navbar';
import ServicesList from '@/components/services/service';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';

export default function ServicesPage() {
  const { getVal, loading } = useCMS('services');

  return (
    <main className="min-h-[100dvh] bg-stone-50 dark:bg-neutral-950 font-sans">
      <Navbar />
      
      {/* Header Segar */}
      <div className="pt-32 pb-16 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 transition-all duration-300">
        <div className="container mx-auto px-4 max-w-4xl">
          
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-stone-50 dark:bg-neutral-800 text-stone-600 dark:text-neutral-300 rounded-xl border border-stone-200/50 dark:border-neutral-700/50 hover:bg-white dark:hover:bg-neutral-700 hover:shadow-sm transition-all text-sm font-medium w-max"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>

          <div className="text-center mt-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-stone-900 dark:text-white mb-6 tracking-tight flex items-center justify-center gap-3">
              {getVal('service_main_title', 'Layanan Digital Premium')}
              {!loading && <Sparkles className="w-8 h-8 text-emerald-500 animate-pulse hidden sm:block" />}
            </h1>
            <p className="text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-3xl mx-auto">
              {getVal('service_main_desc', 'Kami menawarkan berbagai keahlian teknologi menyeluruh *(end-to-end)* untuk mendukung percepatan laju bisnis dan infrastruktur *startup* Anda ke level korporasi.')}
            </p>
          </div>
        </div>
      </div>

      {/* Komponen Layanan Utama */}
      <div className="pb-24">
        <ServicesList />
      </div>
    </main>
  );
}
