"use client";

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
import { DynamicIcon } from '@/components/ui/dynamic-icon';

export default function BentoGateway() {
  const { getVal, loading } = useCMS('home');

  return (
    <section className="py-24 bg-transparent relative z-10">
      {/* Decorative gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-emerald-500/5 blur-3xl pointer-events-none rounded-full" />

      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        
        <div className="text-center mb-16 transition-all duration-300">
          <h2 className="text-sm font-bold tracking-widest text-emerald-600 dark:text-emerald-400 uppercase mb-4 flex items-center justify-center gap-2">
            <Sparkles size={16} className={!loading ? "animate-pulse" : ""} /> {getVal('bento_main_label', 'Eksplorasi')}
          </h2>
          <h3 className="text-3xl md:text-5xl font-bold text-stone-900 dark:text-white mb-6 tracking-tight">
            {getVal('bento_main_title', 'Keahlian & Karya Kami')}
          </h3>
          <p className="text-lg text-neutral-500 dark:text-neutral-400 max-w-2xl mx-auto">
            {getVal('bento_main_desc', 'Masuk lebih dalam ke ekosistem Helvetecha. Telusuri layanan premium, lihat mahakarya revolusioner, atau dapatkan perangkat lunak digital inovatif kami.')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Services (Besar/Lebar) */}
          <Link href="/services" className="group md:col-span-2 relative overflow-hidden bg-white/60 backdrop-blur-2xl dark:bg-neutral-900/50 rounded-[2rem] p-6 lg:p-12 border border-white dark:border-neutral-800 shadow-[0_8px_32px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_48px_rgba(16,185,129,0.15)] hover:border-emerald-200 hover:-translate-y-1 transition-all duration-500">
            <div className="absolute -top-10 -right-10 p-8 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 group-hover:scale-110 group-hover:rotate-12 transition-all duration-700 pointer-events-none">
              <DynamicIcon name={getVal('bento_card1_icon', 'Layers')} className="w-40 h-40 md:w-80 md:h-80 text-emerald-600" />
            </div>
            <div className="relative z-10 flex flex-col h-full justify-between items-center sm:items-start text-center sm:text-left transition-all duration-300">
              <div className="w-16 h-16 bg-white shadow-sm border border-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-8 md:mb-16">
                <DynamicIcon name={getVal('bento_card1_icon', 'Layers')} className="w-8 h-8 group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <h4 className="text-3xl font-bold text-stone-900 dark:text-white mb-4 group-hover:text-emerald-700 transition-colors">
                  {getVal('bento_card1_title', 'Layanan Digital')}
                </h4>
                <p className="text-neutral-500 dark:text-neutral-400 text-lg mb-8 max-w-md mx-auto sm:mx-0">
                  {getVal('bento_card1_desc', 'Dari sistem website tingkat tinggi hingga integrasi kecerdasan buatan, kami siap merealisasikan arsitektur impian Anda.')}
                </p>
                <div className="inline-flex items-center justify-center gap-2 font-bold text-emerald-600 dark:text-emerald-400 group-hover:gap-4 transition-all">
                  Lihat Semua Layanan <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </Link>

          {/* Card 2: Products (Tinggi) */}
          <Link href="/product" className="group md:row-span-2 relative overflow-hidden bg-stone-900/90 backdrop-blur-3xl dark:bg-black/80 rounded-[2rem] p-8 md:p-12 border border-stone-800/50 dark:border-neutral-800 shadow-[0_16px_40px_rgba(0,0,0,0.1)] hover:shadow-[0_16px_48px_rgba(16,185,129,0.2)] hover:-translate-y-1 hover:border-emerald-500/50 transition-all duration-500 flex flex-col items-center text-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative z-10 transition-all duration-300">
              <div className="w-24 h-24 mx-auto bg-stone-800/50 backdrop-blur-lg dark:bg-neutral-900 text-white rounded-[2rem] flex items-center justify-center mb-10 group-hover:scale-110 group-hover:-rotate-6 shadow-inner transition-all duration-500 border border-stone-700/50 dark:border-neutral-800">
                <DynamicIcon name={getVal('bento_card2_icon', 'ShoppingBag')} className="w-10 h-10 group-hover:text-emerald-400 transition-colors" />
              </div>
              <h4 className="text-3xl font-bold text-white mb-4 group-hover:text-emerald-300 transition-colors whitespace-pre-line">
                {getVal('bento_card2_title', 'Katalog\nProduk')}
              </h4>
              <p className="text-stone-300 dark:text-neutral-400 text-lg mb-10 leading-relaxed">
                {getVal('bento_card2_desc', 'Platform SaaS dan perkakas digital siap pakai bernilai tinggi untuk mempercepat laju bisnis Anda.')}
              </p>
              <div className="inline-flex items-center gap-2 font-bold text-stone-900 bg-white px-6 py-3.5 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-md">
                Eksplorasi <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </Link>

          {/* Card 3: Projects (Sisa Lebar) */}
          <Link href="/projects" className="group md:col-span-2 relative overflow-hidden bg-white/60 backdrop-blur-2xl dark:bg-neutral-900/50 rounded-[2rem] p-8 md:p-12 border border-white dark:border-neutral-800 shadow-[0_8px_32px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_48px_rgba(16,185,129,0.15)] hover:border-emerald-200 hover:-translate-y-1 transition-all duration-500">
            <div className="absolute right-0 bottom-0 top-0 w-1/2 bg-gradient-to-l from-emerald-50 dark:from-emerald-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-8 text-center sm:text-left transition-all duration-300">
              <div className="w-20 h-20 shrink-0 bg-emerald-50 dark:bg-neutral-800 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                <DynamicIcon name={getVal('bento_card3_icon', 'Rocket')} className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-3xl font-bold text-stone-900 dark:text-white mb-3 group-hover:text-emerald-700 transition-colors">
                  {getVal('bento_card3_title', 'Portofolio Mahakarya')}
                </h4>
                <p className="text-neutral-500 dark:text-neutral-400 text-lg mb-6">
                  {getVal('bento_card3_desc', 'Jelajahi rekam jejak inovasi yang telah kami kerjakan secara rahasia maupun open-source.')}
                </p>
                <div className="inline-flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400 group-hover:gap-4 transition-all">
                  Lihat Showcase <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </Link>

        </div>
      </div>
    </section>
  );
}
