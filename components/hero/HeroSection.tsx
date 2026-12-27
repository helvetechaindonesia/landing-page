import Image from 'next/image';
import { Layers, Users, Zap, ArrowRight, MessageSquare } from 'lucide-react';

interface HeroSectionProps {
  onNav: (section: 'services' | 'projects' | 'workflow') => void;
}

export default function HeroSection({ onNav }: HeroSectionProps) {
  const waLink = "https://wa.me/6281234567890?text=Halo%20Helvetecha%20Digital%20Solusi,%20saya%20tertarik%20untuk%20berkonsultasi%20mengenai%20layanan%20dan%20partnership.";

  return (
    <section className="relative w-full h-screen min-h-[700px] flex flex-col justify-between overflow-hidden bg-zinc-950 pt-20 pb-8 md:pt-28 md:pb-12">
      {/* Background Image & Effects */}
      <div className="absolute inset-0 z-0">
        <Image 
          src="/hero_bg_v2.png" 
          alt="Helvetecha Background" 
          fill 
          className="object-cover object-right opacity-30 select-none pointer-events-none"
          priority
        />
        {/* Spotlight Overlay */}
        <div className="absolute inset-0 bg-zinc-950/85 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
      </div>

      {/* Hero Body Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full flex-grow flex items-center justify-start">
        <div className="w-full max-w-5xl flex flex-col items-start text-left mx-auto md:items-center md:text-center px-4">
          <span className="hidden md:block text-[10px] sm:text-xs font-bold tracking-[0.4em] text-emerald-400 uppercase mb-4 animate-fade-in">
            Premium Digital Creator & Architect
          </span>
          
          {/* Mobile 3-line Left-Aligned Title (Fintech Aesthetic with varied sizes & weights) */}
          <h1 className="md:hidden flex flex-col gap-1 tracking-tight mb-2 text-left w-full select-none">
            <span className="text-zinc-400 text-lg font-light uppercase tracking-widest leading-none">Spesialis</span>
            <span className="text-white text-3xl font-black uppercase tracking-tight leading-none">Perancang Sistem</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 text-2xl font-bold">& Pertumbuhan Bisnis</span>
          </h1>

          {/* Desktop Title */}
          <h1 className="hidden md:block text-2xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white mb-4 sm:mb-8 leading-[1.1]">
            Spesialis Perancang Sistem <br className="hidden sm:inline" /> 
            dan Pertumbuhan <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">Bisnis</span>
          </h1>
          
          <p className="hidden md:block text-xs sm:text-sm md:text-base text-zinc-400 max-w-xl leading-relaxed font-light mb-4 px-2">
            Kami mendedikasikan presisi teknis dan ketajaman kreatif untuk melahirkan sistem operasional digital kelas dunia untuk bisnis Anda.
          </p>
        </div>
      </div>

      {/* Responsive Quick Nav Buttons at the bottom */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full mb-6 mt-2">
        
        {/* 1. DESKTOP ONLY: 3 Large Premium Cards Layout */}
        <div className="hidden md:grid grid-cols-3 gap-6">
          {/* Button 1: Layanan */}
          <button 
            onClick={() => onNav('services')}
            className="group flex flex-col justify-between text-left p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-zinc-800 bg-zinc-900/40 backdrop-blur-md hover:bg-emerald-500/10 hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] transition-all duration-500 transform hover:-translate-y-2 cursor-pointer h-48 sm:h-60"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-zinc-850 group-hover:bg-emerald-500/20 text-emerald-400 group-hover:text-emerald-300 flex items-center justify-center transition-colors duration-500">
              <Layers className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div className="mt-4 sm:mt-8 w-full">
              <div className="flex items-center justify-between w-full">
                <p className="text-lg sm:text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">Layanan</p>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-[10px] sm:text-xs text-zinc-500 mt-1 sm:mt-2 leading-relaxed">Ekosistem digital, website, aplikasi, dan visual strategi premium.</p>
            </div>
          </button>

          {/* Button 2: Proyek */}
          <button 
            onClick={() => onNav('projects')}
            className="group flex flex-col justify-between text-left p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-zinc-800 bg-zinc-900/40 backdrop-blur-md hover:bg-emerald-500/10 hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] transition-all duration-500 transform hover:-translate-y-2 cursor-pointer h-48 sm:h-60"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-zinc-850 group-hover:bg-emerald-500/20 text-emerald-400 group-hover:text-emerald-300 flex items-center justify-center transition-colors duration-500">
              <Users className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div className="mt-4 sm:mt-8 w-full">
              <div className="flex items-center justify-between w-full">
                <p className="text-lg sm:text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">Kapasitas Proyek</p>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-[10px] sm:text-xs text-zinc-500 mt-1 sm:mt-2 leading-relaxed">Portofolio mahakarya sistem digital & kolaborasi partnership kami.</p>
            </div>
          </button>

          {/* Button 3: Sistem Pemesanan */}
          <button 
            onClick={() => onNav('workflow')}
            className="group flex flex-col justify-between text-left p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-zinc-800 bg-zinc-900/40 backdrop-blur-md hover:bg-emerald-500/10 hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] transition-all duration-500 transform hover:-translate-y-2 cursor-pointer h-48 sm:h-60"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-zinc-850 group-hover:bg-emerald-500/20 text-emerald-400 group-hover:text-emerald-300 flex items-center justify-center transition-colors duration-500">
              <Zap className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div className="mt-4 sm:mt-8 w-full">
              <div className="flex items-center justify-between w-full">
                <p className="text-lg sm:text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">Sistem Pemesanan</p>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-[10px] sm:text-xs text-zinc-500 mt-1 sm:mt-2 leading-relaxed">Transparansi alur kerja, etika kemitraan, & konsep operasional.</p>
            </div>
          </button>
        </div>

        {/* 2. MOBILE ONLY: 2x2 Fintech Box/Card Buttons Grid Layout */}
        <div className="grid grid-cols-2 gap-4 md:hidden max-w-sm mx-auto w-full px-4 mb-4">
          {/* Button 1: Layanan */}
          <button 
            onClick={() => onNav('services')}
            className="w-full h-28 rounded-3xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur-md flex flex-col justify-between p-5 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all duration-300 transform active:scale-95 shadow-xl cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Layers className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-white block tracking-wide">Layanan</span>
              <span className="text-[9px] text-zinc-500 font-medium block mt-0.5">Sistem & Visual</span>
            </div>
          </button>

          {/* Button 2: Proyek */}
          <button 
            onClick={() => onNav('projects')}
            className="w-full h-28 rounded-3xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur-md flex flex-col justify-between p-5 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all duration-300 transform active:scale-95 shadow-xl cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-white block tracking-wide">Proyek</span>
              <span className="text-[9px] text-zinc-500 font-medium block mt-0.5">Portofolio</span>
            </div>
          </button>

          {/* Button 3: Pemesanan */}
          <button 
            onClick={() => onNav('workflow')}
            className="w-full h-28 rounded-3xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur-md flex flex-col justify-between p-5 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all duration-300 transform active:scale-95 shadow-xl cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Zap className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-white block tracking-wide">Pemesanan</span>
              <span className="text-[9px] text-zinc-500 font-medium block mt-0.5">Alur & Prinsip</span>
            </div>
          </button>

          {/* Button 4: Konsultasi (WA Direct - Fully Lit Green Fintech Call-To-Action) */}
          <a 
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-28 rounded-3xl border border-emerald-500/40 bg-emerald-950/40 backdrop-blur-md flex flex-col justify-between p-5 hover:border-emerald-400 hover:bg-emerald-500/20 transition-all duration-300 transform active:scale-95 shadow-[0_0_20px_rgba(16,185,129,0.25)] cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-400 text-zinc-950 flex items-center justify-center shadow-[0_0_10px_rgba(52,211,153,0.3)]">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-white block tracking-wide">Konsultasi</span>
              <span className="text-[9px] text-emerald-300 font-bold block mt-0.5">WhatsApp</span>
            </div>
          </a>
        </div>

      </div>
    </section>
  );
}



