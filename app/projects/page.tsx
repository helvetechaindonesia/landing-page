import Navbar from '@/components/layout/navbar';
import ProjectTypes from '@/components/hero/type';
import ActiveProjects from '@/components/project/ActiveProjects';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function ProjectsPage() {
  return (
    <main className="min-h-[100dvh] bg-stone-50 dark:bg-neutral-950 font-sans">
      <Navbar />
      
      {/* Header Premium */}
      <div className="pt-32 pb-16 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800">
        <div className="container mx-auto px-4 max-w-4xl">
          
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 px-4 py-2 mb-6 bg-stone-50 dark:bg-neutral-800 text-stone-600 dark:text-neutral-300 rounded-xl border border-stone-200/50 dark:border-neutral-700/50 hover:bg-white dark:hover:bg-neutral-700 hover:shadow-sm transition-all text-sm font-medium w-max"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>

          <div className="text-center mt-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-stone-900 dark:text-white mb-6 tracking-tight">Portofolio <span className="text-blue-600 dark:text-blue-500">Karya</span></h1>
          <p className="text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Membentang dari infrastruktur keuangan yang ketat hingga aplikasi gaya hidup jutaan pelanggan. Inilah kompilasi rekam jejak mahakarya kami.
          </p>
          </div>
        </div>
      </div>

      {/* Komponen Pameran */}
      <div className="py-12">
        <ProjectTypes />
        <ActiveProjects />
      </div>
    </main>
  );
}
