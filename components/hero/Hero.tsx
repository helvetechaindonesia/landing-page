"use client";

import { ArrowRight, Sparkles, Cpu, Database, Smartphone, Globe, Code2 } from 'lucide-react';
import Link from 'next/link';
import { useCMS } from '@/hooks/useCMS';
import { DynamicIcon } from '@/components/ui/dynamic-icon';

export default function Hero() {
  const { getVal, loading } = useCMS('home');

  return (
    <section className="relative flex items-center justify-center pt-28 pb-16 md:pt-40 md:pb-32 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] md:w-[800px] h-[300px] md:h-[400px] bg-emerald-200/40 blur-[100px] md:blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-[300px] md:w-[600px] h-[300px] bg-stone-200/50 blur-[80px] md:blur-[100px] rounded-full" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Kolom Kiri: Teks */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-200/50 border border-stone-300 text-sm text-emerald-700 mb-8 transition-all duration-300">
              <Sparkles size={16} className={!loading ? "animate-pulse" : ""} />
              <span>{getVal('hero_badge', 'Pioneering the Digital Unknown')}</span>
            </div>
            
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-stone-900 mb-6 leading-tight transition-all duration-300">
              {getVal('hero_title_1', 'Experimental')} <br />
              <span className="bg-gradient-to-r from-emerald-600 via-green-700 to-teal-800 bg-clip-text text-transparent">
                {getVal('hero_title_2', 'Digital Development')}
              </span>
            </h2>
            
            <p className="max-w-xl text-base sm:text-lg text-stone-600 mb-8 md:mb-10 leading-relaxed px-4 sm:px-0 transition-all duration-300">
              {getVal('hero_description', 'Kami bukan sekadar agency. Helvetecha bereksperimen dengan teknologi mutakhir untuk menciptakan pengalaman digital, produk, dan sistem yang menembus batas konvensional standar industri.')}
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-4 w-full sm:w-auto px-4 sm:px-0">
              <Link href="/#contact" className="w-full sm:w-auto flex justify-center items-center gap-2 bg-emerald-800 text-white px-8 py-3 rounded-md font-semibold hover:bg-emerald-900 hover:scale-105 transition-all">
                Start a Project <ArrowRight size={18} />
              </Link>
              <Link href="/projects" className="w-full sm:w-auto flex justify-center items-center gap-2 bg-transparent border border-stone-300 text-stone-700 px-8 py-3 rounded-md font-semibold hover:bg-stone-200 hover:scale-105 transition-all">
                Explore Our Labs
              </Link>
            </div>
          </div>

          {/* Kolom Kanan: Creative Tech UI Cluster */}
          <div className="relative flex items-center justify-center w-full aspect-[4/3] sm:aspect-square max-w-lg mx-auto lg:max-w-none lg:h-[550px] order-2 lg:mt-0 mt-8 group perspective-[1000px]">
            {/* Base Container: Invisible Free-floating Stage */}
            <div className="absolute inset-0 transform transition-all duration-700 group-hover:rotate-1 group-hover:scale-[1.02] flex items-center justify-center scale-90 sm:scale-100">
               
               {/* Background Radar / Tech pattern */}
               <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-100/50 dark:from-emerald-900/20 via-transparent to-transparent opacity-80" />
               <div className="absolute w-[150%] h-[150%] md:w-[800px] md:h-[800px] border border-emerald-500/10 rounded-full border-dashed animate-[spin_40s_linear_infinite]" />
               <div className="absolute w-[120%] h-[120%] md:w-[600px] md:h-[600px] border border-emerald-500/10 rounded-full border-dashed animate-[spin_30s_linear_infinite_reverse]" />
               
               {/* 1. Center Core: CPU/AI Brain */}
               <div 
                  className="absolute z-30 flex items-center justify-center w-28 h-28 md:w-40 md:h-40 bg-white dark:bg-neutral-950 rounded-3xl shadow-2xl border border-stone-200 dark:border-neutral-800 group-hover:scale-110 group-hover:shadow-emerald-500/20 transition-all duration-700"
                  style={{ animation: 'float-up-down 6s ease-in-out infinite' }}
               >
                 <div className="absolute inset-0 bg-emerald-500/10 rounded-3xl animate-ping opacity-50" style={{ animationDuration: '3s' }} />
                 <Cpu className="w-12 h-12 md:w-16 md:h-16 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />
               </div>

               {/* 2. Floating Code Widget */}
               <div 
                  className="absolute top-[15%] right-[10%] w-48 p-5 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl border border-white dark:border-neutral-700 rounded-2xl shadow-xl z-20 group-hover:translate-x-4 group-hover:-translate-y-4 transition-transform duration-700 hidden sm:block" 
                  style={{ animation: 'float-up-down 5s ease-in-out infinite alternate' }}
               >
                 <div className="flex items-center gap-2 mb-4">
                   <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                   <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                   <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                 </div>
                 <div className="space-y-2">
                   <div className="h-2 w-full bg-stone-200 dark:bg-neutral-700 rounded-full" />
                   <div className="h-2 w-5/6 bg-emerald-100 dark:bg-emerald-900/50 rounded-full" />
                   <div className="h-2 w-4/6 bg-stone-200 dark:bg-neutral-700 rounded-full" />
                 </div>
               </div>

               {/* 3. Floating Database/Server Icon */}
               <div 
                  className="absolute bottom-[20%] left-[8%] flex flex-col items-center justify-center w-24 h-24 md:w-28 md:h-28 bg-emerald-50 dark:bg-emerald-950/50 backdrop-blur-xl border border-emerald-100 dark:border-emerald-900/50 rounded-2xl z-40 shadow-xl group-hover:-translate-x-6 group-hover:translate-y-2 transition-transform duration-700" 
                  style={{ animation: 'float-up-down 7s ease-in-out infinite alternate-reverse' }}
               >
                 <Database className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mb-2" />
                 <span className="text-[10px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-500 uppercase tracking-wider">99.9% Uptime</span>
               </div>

               {/* 4. Floating Mobile/App Icon */}
               <div 
                  className="absolute top-[20%] left-[10%] flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl border border-white dark:border-neutral-700 rounded-2xl z-10 shadow-lg group-hover:-translate-x-2 group-hover:-translate-y-4 transition-transform duration-700" 
                  style={{ animation: 'float-up-down 8s ease-in-out infinite 1s' }}
               >
                 <Smartphone className="w-8 h-8 text-stone-600 dark:text-stone-400" />
               </div>

               {/* 5. Floating Global Network Icon */}
               <div 
                  className="absolute bottom-[15%] right-[12%] flex items-center justify-center w-20 h-20 md:w-24 md:h-24 bg-white dark:bg-neutral-900 backdrop-blur-xl border border-stone-200 dark:border-neutral-800 rounded-full z-20 shadow-xl group-hover:translate-x-4 group-hover:translate-y-4 transition-transform duration-700" 
                  style={{ animation: 'float-up-down 6s ease-in-out infinite 0.5s' }}
               >
                 <Globe className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-[spin_10s_linear_infinite]" />
               </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}