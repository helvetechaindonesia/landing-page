import React from 'react';
import { ArrowRight, Send, Briefcase } from 'lucide-react';
import Link from 'next/link';

export default function Cooperation() {
  return (
    <section id="contact" className="py-24 relative overflow-hidden bg-neutral-900 dark:bg-neutral-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-emerald-600/20 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-emerald-900/40 via-transparent to-transparent" />
      
      <div className="container px-4 mx-auto relative z-10">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-800 rounded-3xl p-8 md:p-16 lg:p-20 overflow-hidden shadow-2xl border border-emerald-500/30">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
            <div className="lg:w-2/3 text-center lg:text-left text-white">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-8 mx-auto lg:mx-0 backdrop-blur-md border border-white/20">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Siap Mewujudkan Ide Anda?</h2>
              <p className="text-emerald-100/90 text-lg md:text-xl leading-relaxed mb-8 max-w-2xl">
                Bicarakan visi digital Anda bersama tim kami. Mulai dari desain, pengembangan aplikasi web, hingga solusi perangkat lunak *enterprise*.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <a 
                  href="https://wa.me/6281931315944?text=Halo%20tim%20Helvetecha%21%20Saya%20tertarik%20untuk%20konsultasi%20mengenai%20pembuatan%20produk%20digital.%20Boleh%20saya%20minta%20info%20lebih%20lanjut%3F" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-white text-emerald-700 px-8 py-4 rounded-xl font-bold hover:bg-neutral-50 hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  <Send className="w-5 h-5" />
                  Hubungi Kami
                </a>
                <Link href="/projects" className="flex items-center justify-center gap-2 bg-emerald-700/50 text-white px-8 py-4 rounded-xl font-bold hover:bg-emerald-700 hover:scale-105 transition-all duration-300 backdrop-blur-sm border border-emerald-500/30">
                  Lihat Portofolio
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
            
            <div className="lg:w-1/3 w-full max-w-md hidden lg:block">
              {/* Dummy decorative elements */}
              <div className="relative">
                <div className="absolute inset-0 bg-white/10 blur-3xl rounded-full" />
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl relative">
                  <div className="space-y-4">
                    <div className="h-2 w-1/3 bg-white/30 rounded-full" />
                    <div className="h-2 w-2/3 bg-white/20 rounded-full" />
                    <div className="h-2 w-1/2 bg-white/20 rounded-full" />
                    <div className="my-6 border-t border-white/10" />
                    <div className="flex justify-between items-center">
                       <div className="h-10 w-24 bg-white/20 rounded-lg" />
                       <div className="h-10 w-10 bg-white/30 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
