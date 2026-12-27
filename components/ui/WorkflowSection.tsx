import { useState, useRef } from 'react';
import { CheckCircle2, CircleDollarSign, Copyright, RefreshCw, Handshake, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';

const principles = [
  {
    title: 'Berbasis Kemitraan',
    icon: Handshake,
    content: 'Helvetecha bekerja dengan landasan kemitraan, namun kami tetap melayani pembelian lepas (non-kemitraan) apabila fungsi dan situasinya memungkinkan.',
    img: '/images/principle_1.jpg',
  },
  {
    title: 'Harga berbasis Kebutuhan',
    icon: CircleDollarSign,
    content: 'Kami tidak menyediakan daftar harga layanan baku. Biaya layanan akan dihitung spesifik berdasarkan hasil diskusi dan strategi awal.',
    img: '/images/principle_2.jpg',
  },
  {
    title: 'Hak Cipta & Orisinalitas',
    icon: Copyright,
    content: 'Karya, sistem, dan konsep 100% orisinil. Hak guna komersil sepenuhnya milik mitra. Hak cipta kreator tetap milik Helvetecha.',
    img: '/images/principle_3.jpg',
  },
  {
    title: 'Fleksibilitas Pembiayaan',
    icon: RefreshCw,
    content: 'Helvetecha berhak membuka pembiayaan operasional dengan bentuk investasi proyek berjangka. Mitra dapat menjadi investor untuk proyeknya sendiri.',
    img: '/images/principle_4.jpg',
  },
  {
    title: 'Publikasi Kemitraan',
    icon: CheckCircle2,
    content: 'Seluruh mitra akan dipublikasikan sebagai partner resmi sebagai bentuk validasi. Jika butuh kerahasiaan, wajib didiskusikan sejak awal.',
    img: '/images/principle_5.jpg',
  }
];

const workflows = [
  { step: '01', title: 'Diskusi & Pitching', desc: 'Perancangan strategi awal dan analisa kebutuhan.' },
  { step: '02', title: 'Kesepakatan', desc: 'Negosiasi harga, timeline, dan konsep operasional.' },
  { step: '03', title: 'Eksekusi', desc: 'Pengembangan sistem, visual, dan pengawasan ketat.' },
  { step: '04', title: 'Pengaplikasian', desc: 'Rilis, evaluasi awal, dan testing fungsionalitas.' },
  { step: '05', title: 'Pengembangan', desc: 'Pelatihan tambahan dan eskalasi kapasitas.' }
];

export default function WorkflowSection() {
  const [activeCard, setActiveCard] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientY;
    const diff = touchStart - touchEnd;

    // Swipe up (shows next card)
    if (diff > 40) {
      if (activeCard < principles.length - 1) {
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
    <section id="workflow" className="bg-zinc-950 relative text-white h-screen md:h-auto overflow-hidden flex flex-col justify-between">
      
      {/* 1. DESKTOP ONLY: Normal Scrollable Sections */}
      <div className="hidden md:block py-20 w-full">
        <div className="max-w-[90%] 2xl:max-w-[1600px] mx-auto px-4 md:px-10 w-full pb-24">
          <div className="text-center mb-20">
            <h2 className="text-xs font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-2">Alur Kerja</h2>
            <p className="text-3xl md:text-5xl font-bold tracking-tight text-white">
              Dari Konsep Menjadi <span className="text-emerald-400">Realitas</span>
            </p>
          </div>

          {/* Horizontal timeline */}
          <div className="relative flex flex-col md:flex-row items-start justify-between gap-8 md:gap-4 max-w-5xl mx-auto">
            <div className="absolute top-5 left-[10%] right-[10%] h-[2px] bg-zinc-800 hidden md:block" />
            {workflows.map((flow, idx) => (
              <div key={idx} className="relative flex flex-row md:flex-col items-center md:items-center text-left md:text-center gap-4 md:gap-0 flex-1 w-full">
                <div className="relative z-10 w-10 h-10 rounded-full bg-zinc-900 border-2 border-emerald-455 flex items-center justify-center md:mb-4 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <span className="text-xs font-bold text-emerald-400">{flow.step}</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1 md:mt-2">{flow.title}</h4>
                  <p className="text-xs text-zinc-400 max-w-[200px] md:max-w-[140px] leading-relaxed">{flow.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===== PRINSIP & ETIKA — Full bleed dark bg image with cards ===== */}
        <div className="relative w-full min-h-[600px] overflow-hidden border-t border-zinc-900 pt-20">
          {/* Full background image */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/principles_bg.png"
              alt="Background"
              fill
              className="object-cover opacity-20 select-none pointer-events-none"
            />
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-zinc-950/90" />
          </div>

          {/* Content: left text + right scrollable cards */}
          <div className="relative z-10 max-w-[90%] 2xl:max-w-[1600px] mx-auto px-4 md:px-10 w-full pb-20 flex flex-col lg:flex-row items-start gap-12">

            {/* Left side — Title & description */}
            <div className="lg:w-[30%] flex-shrink-0 lg:sticky lg:top-20">
              <h2 className="text-xs font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-4">
                Prinsip & Etika
              </h2>
              <p className="text-3xl lg:text-4xl font-bold text-white leading-tight mb-6">
                Fondasi Cara<br />
                Kami Bekerja
              </p>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-xs">
                Helvetecha memegang teguh nilai profesionalisme dan transparansi dalam setiap kolaborasi teknis maupun kreatif.
              </p>
            </div>

            {/* Right side — Horizontal Slider */}
            <div className="lg:w-[70%] w-full relative">
              {/* Navigation Buttons */}
              <div className="hidden lg:flex gap-3 absolute -top-16 right-0 z-20">
                <button 
                  onClick={() => scroll('left')}
                  className="w-12 h-12 rounded-full border border-zinc-800 bg-zinc-900/50 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-emerald-600 hover:border-emerald-600 transition-all shadow-xl cursor-pointer"
                  aria-label="Previous"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={() => scroll('right')}
                  className="w-12 h-12 rounded-full border border-zinc-800 bg-zinc-900/50 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-emerald-600 hover:border-emerald-600 transition-all shadow-xl cursor-pointer"
                  aria-label="Next"
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              <div 
                ref={scrollRef}
                className="flex gap-6 pb-8 overflow-x-auto lg:overflow-x-hidden snap-x snap-mandatory scroll-smooth no-scrollbar"
              >
                {principles.map((principle, idx) => (
                  <div 
                    key={idx} 
                    className="flex-shrink-0 w-[85%] sm:w-[48%] lg:w-[calc((100%-48px)/2.5)] snap-start bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-[2.5rem] p-10 lg:p-12 flex flex-col group/card min-h-[400px] justify-center hover:border-emerald-500/30 transition-all duration-300"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-10 group-hover/card:bg-emerald-500/20 transition-all duration-500 group-hover/card:scale-110">
                      <principle.icon className="w-8 h-8 text-emerald-400" />
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-bold text-white mb-6 group-hover/card:text-emerald-400 transition-colors tracking-tight">{principle.title}</h3>
                    <p className="text-zinc-300 text-base lg:text-lg leading-relaxed">
                      {principle.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* 2. MOBILE ONLY: 3D Stacking Deck View (One Page No Scroll, Packed Content) */}
      <div 
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="md:hidden flex flex-col justify-between h-full w-full relative z-10 px-6 pt-16 pb-8 overflow-hidden select-none"
      >
        {/* Compact Header */}
        <div className="text-center pt-1 shrink-0">
          <h2 className="text-[9px] font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-0.5">Prinsip & Etika Kerja</h2>
          <p className="text-lg font-bold tracking-tight text-white">
            Fondasi Kerja <span className="text-emerald-400">Kami</span>
          </p>
        </div>

        {/* Connected Horizontal Timeline - 2 Rows for Mobile Visibility (Fully Illuminated) */}
        <div className="w-full max-w-sm mx-auto px-1 mt-4 mb-4 shrink-0 flex flex-col gap-4">
          
          {/* Row 1: Steps 01, 02, 03 */}
          <div className="relative flex items-center justify-between px-4">
            {/* Timeline Connector Line Row 1 */}
            <div className="absolute left-[12%] right-[12%] top-[12px] h-[1px] bg-emerald-500/25 z-0" />
            
            {workflows.slice(0, 3).map((flow, idx) => (
              <div key={idx} className="relative z-10 flex flex-col items-center w-[28%]">
                <div className="w-6 h-6 rounded-full flex items-center justify-center border bg-emerald-950/80 border-emerald-400 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)] shrink-0">
                  <span className="text-[9px] font-bold">{flow.step}</span>
                </div>
                <span className="text-[8px] mt-1 font-bold text-center text-emerald-400 whitespace-nowrap">
                  {flow.title}
                </span>
              </div>
            ))}
          </div>

          {/* Row 2: Steps 04, 05 */}
          <div className="relative flex items-center justify-center gap-14 px-4">
            {/* Timeline Connector Line Row 2 */}
            <div className="absolute left-[30%] right-[30%] top-[12px] h-[1px] bg-emerald-500/25 z-0" />
            
            {workflows.slice(3, 5).map((flow, idx) => (
              <div key={idx} className="relative z-10 flex flex-col items-center w-[28%]">
                <div className="w-6 h-6 rounded-full flex items-center justify-center border bg-emerald-950/80 border-emerald-400 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)] shrink-0">
                  <span className="text-[9px] font-bold">{flow.step}</span>
                </div>
                <span className="text-[8px] mt-1 font-bold text-center text-emerald-400 whitespace-nowrap">
                  {flow.title}
                </span>
              </div>
            ))}
          </div>

        </div>

        {/* 3D Stacking Deck Cards Container (Height calibrated to balance with top 2-row timeline) */}
        <div 
          className="relative w-full h-[44vh] max-h-[330px] mt-2 mb-auto flex items-center justify-center"
          style={{ perspective: '1200px' }}
        >
          {principles.map((principle, index) => {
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
                className="absolute inset-0 bg-zinc-900 border border-zinc-800 p-6 rounded-[1.75rem] flex flex-col justify-start transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] shadow-[0_20px_50px_rgba(0,0,0,0.5)] cursor-pointer"
                style={{
                  transform: transformStyle,
                  opacity: opacity,
                  zIndex: zIndex,
                  transformOrigin: 'bottom center',
                  backfaceVisibility: 'hidden'
                }}
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 shrink-0">
                  <principle.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2 leading-tight shrink-0">{principle.title}</h3>
                <p className="text-[13.5px] text-zinc-300 leading-relaxed overflow-hidden">{principle.content}</p>
              </div>
            );
          })}
        </div>

        {/* Dynamic Indicator Guides */}
        <div className="w-full flex flex-col items-center justify-center text-center mt-1">
          {activeCard < principles.length - 1 ? (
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
            {principles.map((_, idx) => (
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