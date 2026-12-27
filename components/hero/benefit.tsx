"use client";

import { useCMS } from '@/hooks/useCMS';
import { DynamicIcon } from '@/components/ui/dynamic-icon';
import { ArrowUpRight } from 'lucide-react';

export default function Benefit() {
  const { getVal, loading } = useCMS('home');

  const benefits = [
    {
      id: 1,
      title: getVal('benefit_1_title', 'Modern Stack'),
      description: getVal('benefit_1_desc', 'Dibangun dengan teknologi terbaru untuk performa maksimal dan skalabilitas tinggi.'),
      icon: getVal('benefit_1_icon', 'Code2'),
      color: "text-emerald-500"
    },
    {
      id: 2,
      title: getVal('benefit_2_title', 'High Performance'),
      description: getVal('benefit_2_desc', 'Optimasi tingkat lanjut untuk waktu muat kilat dan pengalaman pengguna yang mulus.'),
      icon: getVal('benefit_2_icon', 'Zap'),
      color: "text-amber-500"
    },
    {
      id: 3,
      title: getVal('benefit_3_title', 'Scalable Architecture'),
      description: getVal('benefit_3_desc', 'Infrastruktur yang dirancang untuk tumbuh seiring dengan perkembangan bisnismu.'),
      icon: getVal('benefit_3_icon', 'Network'),
      color: "text-blue-500"
    },
    {
      id: 4,
      title: getVal('benefit_4_title', 'AI Integration'),
      description: getVal('benefit_4_desc', 'Kecerdasan buatan terintegrasi untuk otomatisasi dan analisis data cerdas.'),
      icon: getVal('benefit_4_icon', 'Cpu'),
      color: "text-purple-500"
    }
  ];

  return (
    <section className="w-full relative z-10 bg-emerald-950 border-y border-emerald-900 overflow-hidden">
      
      {/* Efek Background Keren (Radial Glow & Grid) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-800/40 via-emerald-950 to-emerald-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 py-16 lg:py-24 relative z-10 transition-all duration-300">
        
        {/* Header Section */}
        <div className="mb-12 lg:mb-16 text-center">
          <h2 className={`text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 tracking-tight ${!loading ? "animate-pulse" : ""}`}>
             {getVal('benefit_main_title', 'Core Capabilities')}
          </h2>
          <p className="text-emerald-100/70 max-w-2xl mx-auto text-base sm:text-lg px-4">
             {getVal('benefit_main_desc', 'Membawa ide-ide liar menjadi realitas digital dengan fondasi teknologi yang solid...')}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {benefits.map((benefit) => {
            return (
              <div 
                key={benefit.id}
                className="relative p-8 rounded-3xl bg-white border border-stone-200 shadow-2xl shadow-black/40 hover:shadow-emerald-900/50 hover:-translate-y-2 hover:border-emerald-400 transition-all duration-500 group overflow-hidden"
              >
                {/* Efek Gradient Background on Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 sm:p-4 bg-stone-50 rounded-2xl group-hover:scale-110 group-hover:bg-white group-hover:shadow-sm transition-all duration-300 border border-stone-100">
                      <DynamicIcon name={benefit.icon} className={benefit.color} size={32} strokeWidth={1.5} />
                    </div>
                    <ArrowUpRight className="text-stone-300 group-hover:text-emerald-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" size={24} />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-stone-900 mb-2 sm:mb-3 group-hover:text-emerald-800 transition-colors">{benefit.title}</h3>
                  <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
                    {benefit.description}
                  </p>
                </div>
                
                {/* Garis Aksen di Bawah yang Muncul Saat Hover */}
                <div className="absolute bottom-0 left-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 w-0 group-hover:w-full transition-all duration-500" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}