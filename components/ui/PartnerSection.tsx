"use client";

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const partners = [
  { name: 'Acme Corp', desc: 'Digital Commerce', color: 'from-emerald-500/20 to-teal-500/20' },
  { name: 'Vertex Labs', desc: 'Research & Dev', color: 'from-sky-500/20 to-blue-500/20' },
  { name: 'Pulse Digital', desc: 'Media Agency', color: 'from-violet-500/20 to-purple-500/20' },
  { name: 'NovaTech', desc: 'Tech Solutions', color: 'from-amber-500/20 to-orange-500/20' },
  { name: 'Orbit Studio', desc: 'Creative Studio', color: 'from-rose-500/20 to-pink-500/20' },
  { name: 'Forge Inc', desc: 'Manufacturing', color: 'from-lime-500/20 to-green-500/20' },
  { name: 'Helix Systems', desc: 'Cloud Infra', color: 'from-cyan-500/20 to-teal-500/20' },
];

export default function PartnerSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [mobilePage, setMobilePage] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;

    // Swipe left (swipe to next page)
    if (diff > 50) {
      setMobilePage(1);
    }
    // Swipe right (swipe to previous page)
    if (diff < -50) {
      setMobilePage(0);
    }
    setTouchStart(null);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const firstCard = container.children[0] as HTMLElement;
      if (!firstCard) return;

      const cardWidth = firstCard.offsetWidth;
      const gap = 24; // gap-6 is 1.5rem = 24px
      const distance = cardWidth + gap;

      container.scrollBy({
        left: direction === 'left' ? -distance : distance,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="bg-zinc-950 relative overflow-hidden py-24 border-t border-zinc-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(16,185,129,0.03)_0%,transparent_55%)] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <p className="text-center text-xs font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-2">
          Kemitraan Strategis
        </p>
        <h3 className="text-center text-3xl md:text-4xl font-bold text-white mb-16">
          Partner & <span className="text-emerald-400">Kolaborator</span>
        </h3>

        {/* 1. DESKTOP ONLY: Horizontal Slider Carousel */}
        <div className="hidden md:block relative group/nav">
          <div 
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto lg:overflow-x-hidden snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {partners.map((partner, index) => (
              <div key={index} className="flex-shrink-0 w-[240px] group cursor-pointer snap-start">
                <div className="rounded-[2rem] overflow-hidden shadow-2xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-md hover:border-emerald-500/30 hover:bg-zinc-900/50 transition-all duration-300">
                  <div className={`h-[240px] bg-gradient-to-br ${partner.color} flex items-center justify-center relative border-b border-zinc-800`}>
                    <span className="text-6xl font-black text-emerald-400/40 select-none group-hover:scale-110 transition-transform duration-500">{partner.name.charAt(0)}</span>
                    <div className="absolute inset-0 bg-emerald-500/0 group-hover:bg-emerald-500/5 transition-colors" />
                  </div>
                  <div className="p-5">
                    <p className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">{partner.name}</p>
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mt-1">{partner.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Buttons */}
          <button 
            onClick={() => scroll('left')}
            className="hidden lg:flex absolute -left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-zinc-800 bg-zinc-900/90 backdrop-blur-sm shadow-xl items-center justify-center text-zinc-400 hover:text-white hover:bg-emerald-600 hover:border-emerald-600 transition-all z-20 opacity-0 group-hover/nav:opacity-100"
            aria-label="Previous"
          >
            <ChevronLeft size={24} />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="hidden lg:flex absolute -right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-zinc-800 bg-zinc-900/90 backdrop-blur-sm shadow-xl items-center justify-center text-zinc-400 hover:text-white hover:bg-emerald-600 hover:border-emerald-600 transition-all z-20 opacity-0 group-hover/nav:opacity-100"
            aria-label="Next"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* 2. MOBILE ONLY: 2-Column 2-Row Pure Slide Grid Layout (Touch Swipe Slide Enabled) */}
        <div 
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="md:hidden overflow-hidden w-full relative pt-2"
        >
          {/* Sliding wrapper using hardware-accelerated transform */}
          <div 
            className="flex transition-transform duration-500 ease-in-out w-full"
            style={{ transform: `translateX(-${mobilePage * 100}%)` }}
          >
            {/* Page 1: First 4 Partners in 2x2 grid */}
            <div className="w-full flex-shrink-0 grid grid-cols-2 gap-4 max-w-sm mx-auto px-1">
              {partners.slice(0, 4).map((partner, index) => (
                <div key={index} className="rounded-[1.5rem] overflow-hidden shadow-xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-md transition-all duration-300">
                  <div className={`h-[120px] bg-gradient-to-br ${partner.color} flex items-center justify-center relative border-b border-zinc-800`}>
                    <span className="text-4xl font-black text-emerald-400/40 select-none">{partner.name.charAt(0)}</span>
                  </div>
                  <div className="p-3 text-center">
                    <p className="text-xs font-bold text-white truncate">{partner.name}</p>
                    <p className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider mt-0.5 truncate">{partner.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Page 2: Remaining 3 Partners in 2x2 grid */}
            <div className="w-full flex-shrink-0 grid grid-cols-2 gap-4 max-w-sm mx-auto px-1">
              {partners.slice(4, 7).map((partner, index) => (
                <div key={index} className="rounded-[1.5rem] overflow-hidden shadow-xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-md transition-all duration-300">
                  <div className={`h-[120px] bg-gradient-to-br ${partner.color} flex items-center justify-center relative border-b border-zinc-800`}>
                    <span className="text-4xl font-black text-emerald-400/40 select-none">{partner.name.charAt(0)}</span>
                  </div>
                  <div className="p-3 text-center">
                    <p className="text-xs font-bold text-white truncate">{partner.name}</p>
                    <p className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider mt-0.5 truncate">{partner.desc}</p>
                  </div>
                </div>
              ))}
              {/* Optional Placeholder slot to fill the 2x2 grid gracefully */}
              <div className="rounded-[1.5rem] border border-zinc-800/40 bg-zinc-900/10 backdrop-blur-md flex flex-col items-center justify-center p-3 text-center min-h-[160px] opacity-40">
                <span className="text-zinc-600 text-xs font-bold">Mitra Berikutnya</span>
              </div>
            </div>
          </div>

          {/* Pagination Indicators / Slide Controls */}
          <div className="flex justify-center items-center gap-3 mt-6">
            <button 
              onClick={() => setMobilePage(0)}
              className={`h-2 rounded-full transition-all duration-300 ${mobilePage === 0 ? 'bg-emerald-400 w-6' : 'bg-zinc-800 w-2'}`}
              aria-label="Halaman 1"
            />
            <button 
              onClick={() => setMobilePage(1)}
              className={`h-2 rounded-full transition-all duration-300 ${mobilePage === 1 ? 'bg-emerald-400 w-6' : 'bg-zinc-800 w-2'}`}
              aria-label="Halaman 2"
            />
          </div>

        </div>
      </div>
    </section>
  );
}