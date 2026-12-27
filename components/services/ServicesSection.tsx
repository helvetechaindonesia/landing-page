"use client";

import { useState, useRef } from 'react';
import { Terminal, PenTool, CalendarRange } from 'lucide-react';

const services = [
  {
    id: 1,
    title: 'Pembuatan Sistem & Mesin Digital',
    description: 'Kami membangun ekosistem digital yang kuat, aman, dan dapat diskalakan sesuai kebutuhan operasional.',
    icon: Terminal,
    features: [
      'Platform Publik (Website/Aplikasi)',
      'Pusat Data Digital (Dashboard)',
      'Konsep Alur Operasional & Tata Kelola',
      'Sistem Keamanan dan Privasi',
      'Dokumentasi & Pelatihan'
    ]
  },
  {
    id: 2,
    title: 'Perancangan Visual & Strategi Pemasaran',
    description: 'Mengubah identitas menjadi daya tarik visual dan merancang kampanye yang mendominasi pasar.',
    icon: PenTool,
    features: [
      'Produksi Visual, Media & Konten',
      'Konsep Kampanye & Tema Besar',
      'Konsep Promosi & Aktivasi Langsung',
      'Manajemen Anggaran Periklanan'
    ]
  },
  {
    id: 3,
    title: 'Manajemen Acara & Pergerakan',
    description: 'Dari konsep hingga eksekusi panggung, kami menangani acara Anda dengan presisi tinggi.',
    icon: CalendarRange,
    features: [
      'Konsep Acara & Detail Operasional',
      'Manajemen Keuangan & Vendor',
      'Pengadaan Tenaga Kerja Profesional',
      'Dokumentasi & Audit Pasca-Acara'
    ]
  }
];

export default function ServicesSection() {
  const [activeCard, setActiveCard] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientY;
    const diff = touchStart - touchEnd;

    // Swipe up (shows next card)
    if (diff > 40) {
      if (activeCard < services.length - 1) {
        setActiveCard(prev => prev + 1);
      }
    }
    // Swipe down (shows previous card)
    if (diff < -40) {
      if (activeCard > 0) {
        setActiveCard(prev => prev - 1);
      }
    }
    setTouchStart(null);
  };

  return (
    <section id="services" className="bg-zinc-950 relative overflow-hidden h-screen md:h-auto">
      
      {/* 1. DESKTOP ONLY: 3-Column Static Widescreen Grid */}
      <div className="hidden md:block py-24 relative z-10 max-w-7xl mx-auto px-6 text-center">
        {/* Abstract background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

        <h2 className="text-xs font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-2">Kapasitas & Layanan</h2>
        <p className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-16">
          Layanan <span className="text-emerald-400">Unggulan</span>
        </p>

        <div className="grid grid-cols-3 gap-8 text-left">
          {services.map((service, index) => (
            <div 
              key={index} 
              className="bg-zinc-900/30 backdrop-blur-md border border-zinc-800 p-8 rounded-[2.5rem] hover:border-emerald-500/30 transition-all duration-300 shadow-2xl"
            >
              <div className="w-14 h-14 bg-zinc-850 rounded-2xl flex items-center justify-center mb-6 text-emerald-400 border border-zinc-800">
                <service.icon size={28} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">{service.title}</h3>
              <p className="text-sm text-zinc-400 mb-6 leading-relaxed">{service.description}</p>
              
              <ul className="space-y-3">
                {service.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start text-sm text-zinc-300">
                    <svg className="w-5 h-5 text-emerald-400 mr-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 2. MOBILE ONLY: 3D Stacking Deck View (One Page No Scroll, Packed Content) */}
      <div 
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="md:hidden flex flex-col justify-between h-full w-full relative z-10 px-6 pt-16 pb-8 overflow-hidden select-none"
      >
        {/* Compact Header for mobile viewport fitting (Reduced spacing, pushed below Back Button) */}
        <div className="text-center pt-1">
          <h2 className="text-[9px] font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-0.5">Kapasitas & Layanan</h2>
          <p className="text-lg font-bold tracking-tight text-white">
            Layanan <span className="text-emerald-400">Unggulan</span>
          </p>
        </div>

        {/* 3D Stacking Deck Cards Container (Height optimized for large premium typography, margin-top increased for visual breathing room) */}
        <div 
          className="relative w-full h-[57vh] max-h-[420px] mt-6 mb-auto flex items-center justify-center"
          style={{ perspective: '1200px' }}
        >
          {services.map((service, index) => {
            let transformStyle = "";
            let opacity = 0;
            let zIndex = 0;

            if (index === activeCard) {
              transformStyle = "translateY(0) scale(1) rotateX(0deg)";
              opacity = 1;
              zIndex = 30;
            } else if (index > activeCard) {
              const depth = index - activeCard;
              const translateY = depth * 12;
              const scale = 1 - depth * 0.04;
              const rotateX = -depth * 5;
              transformStyle = `translateY(${translateY}px) scale(${scale}) rotateX(${rotateX}deg)`;
              opacity = 0.65 / depth;
              zIndex = 30 - depth;
            } else {
              transformStyle = "translateY(-125%) scale(0.85) rotateX(15deg) rotate(-4deg)";
              opacity = 0;
              zIndex = 10;
            }

            return (
              <div 
                key={index}
                className="absolute inset-0 bg-zinc-900 border border-zinc-800 p-6 rounded-[1.75rem] flex flex-col justify-between transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] shadow-[0_20px_50px_rgba(0,0,0,0.5)] cursor-pointer"
                style={{
                  transform: transformStyle,
                  opacity: opacity,
                  zIndex: zIndex,
                  transformOrigin: 'bottom center',
                  backfaceVisibility: 'hidden'
                }}
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-zinc-850 border border-zinc-800 text-emerald-400 flex items-center justify-center mb-4 shrink-0">
                    <service.icon size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 leading-tight shrink-0">{service.title}</h3>
                  <p className="text-[13px] text-zinc-400 leading-relaxed shrink-0">{service.description}</p>
                </div>
                
                <div className="border-t border-zinc-800/80 pt-4 mt-auto overflow-hidden">
                  <ul className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start text-[13px] text-zinc-300 leading-relaxed">
                        <svg className="w-4 h-4 text-emerald-400 mr-2.5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span className="whitespace-normal break-words">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dynamic Indicator Guides */}
        <div className="w-full flex flex-col items-center justify-center text-center mt-1">
          {activeCard < services.length - 1 ? (
            <div className="flex flex-col items-center gap-0.5 animate-bounce pointer-events-none">
              <span className="text-[7.5px] font-bold tracking-[0.2em] text-zinc-500 uppercase">Usap ke atas untuk detail</span>
              <svg className="w-2.5 h-2.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 15l7-7 7 7"></path>
              </svg>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-0.5 animate-pulse pointer-events-none">
              <span className="text-[7.5px] font-bold tracking-[0.2em] text-emerald-400 uppercase">Selesai Membaca</span>
            </div>
          )}
          
          {/* Pagination Indicators */}
          <div className="flex gap-1.5 mt-1.5">
            {services.map((_, idx) => (
              <button 
                key={idx}
                onClick={() => setActiveCard(idx)}
                className={`h-0.5 rounded-full transition-all duration-350 ${idx === activeCard ? 'bg-emerald-400 w-3' : 'bg-zinc-800 w-1'}`}
                aria-label={`Kartu ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

    </section>
  );
}


