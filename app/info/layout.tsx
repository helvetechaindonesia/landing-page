import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/layout/navbar';
import InfoMenu from '@/components/layout/InfoMenu';

export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-neutral-950 font-sans">
      <Navbar />
      
      <div className="container px-4 mx-auto pt-24 md:pt-32 pb-12 md:pb-24 flex flex-col md:flex-row gap-6 md:gap-8">
        
        {/* Sidebar Nav (Menu Kiri) */}
        <aside className="w-full md:w-1/4 shrink-0">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 px-4 py-2 mb-4 md:mb-8 bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700 hover:text-blue-600 transition-all font-medium text-sm md:text-base w-max"
          >
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            Kembali
          </Link>

          <InfoMenu />
        </aside>

        {/* Content Area (Halaman Kanan) */}
        <div className="w-full md:w-3/4">
             {children}
        </div>

      </div>
    </div>
  );
}
