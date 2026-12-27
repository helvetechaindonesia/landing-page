"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Shield, ShieldCheck } from 'lucide-react';

export default function InfoMenu() {
  const pathname = usePathname();

  const TABS = [
    { name: 'Tentang', path: '/info', icon: BookOpen },
    { name: 'Privasi', path: '/info/privacy', icon: Shield },
    { name: 'Syarat', path: '/info/terms', icon: ShieldCheck }
  ];

  // Find active tab, default to 0 if not matched (e.g. at /info directly)
  let activeIndex = TABS.findIndex(t => t.path === pathname);
  if (activeIndex === -1) activeIndex = 0;

  return (
    <>
      {/* 💻 DESKTOP VIEW (Sidebar Klasik) */}
      <div className="hidden md:block bg-white/80 backdrop-blur-xl dark:bg-neutral-900/80 rounded-2xl p-4 shadow-sm border border-neutral-100 dark:border-neutral-800 sticky top-32 z-30">
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4 px-3 mt-2">Buku Panduan</h3>
        <nav className="flex flex-col gap-1">
          {TABS.map((tab, idx) => {
            const isActive = activeIndex === idx;
            return (
              <Link 
                key={tab.path}
                href={tab.path} 
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive 
                  ? 'bg-blue-50 text-blue-600 dark:bg-neutral-800 dark:text-blue-400' 
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                }`}
              >
                <tab.icon className={`w-5 h-5 ${isActive ? 'opacity-100' : 'opacity-70'}`} />
                {tab.name === 'Tentang' ? 'Tentang Kami' : tab.name === 'Privasi' ? 'Kebijakan Privasi' : 'Syarat & Ketentuan'}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* 📱 MOBILE VIEW (iOS Segmented Control / Switcher) */}
      <div className="md:hidden sticky top-24 z-30 mb-6 px-1">
        <div className="relative grid grid-cols-3 bg-neutral-200/80 dark:bg-neutral-800/80 backdrop-blur-xl p-1.5 rounded-2xl shadow-inner border border-neutral-100/50 dark:border-neutral-700/50">
          
          {/* Animated Background Pill */}
          <div 
            className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(33.333%-4px)] bg-white dark:bg-neutral-700 rounded-xl shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
            style={{ transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 6}px))` }}
          />

          {TABS.map((tab, idx) => {
            const isActive = activeIndex === idx;
            return (
              <Link 
                key={tab.path}
                href={tab.path} 
                className={`relative z-10 flex flex-col items-center justify-center gap-1.5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition-colors duration-300 ${
                  isActive 
                  ? 'text-blue-600 dark:text-white' 
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.name}
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
