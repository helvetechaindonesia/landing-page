import React from 'react';
import { ArrowLeft, Calendar, User, Tag, ExternalLink, Code } from 'lucide-react';
import Link from 'next/link';

export default function ProjectDetail() {
  return (
    <article className="min-h-screen bg-neutral-50 dark:bg-neutral-950 pb-24">
      {/* Hero Section */}
      <div className="w-full h-[50vh] min-h-[400px] bg-neutral-900 relative flex items-end">
        <div className="absolute inset-0 overflow-hidden">
          {/* Placeholder for real image */}
          <div className="w-full h-full bg-gradient-to-r from-blue-900 to-neutral-900 opacity-80 mix-blend-multiply" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/20 text-4xl font-bold tracking-widest uppercase">Project Cover Image</span>
          </div>
        </div>
        
        <div className="container relative z-10 px-4 mx-auto pb-12">
          <Link href="/projects" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            Kembali ke Portofolio
          </Link>
          <div className="flex flex-wrap gap-3 mb-6">
            <span className="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">Web App</span>
            <span className="px-3 py-1 bg-white/10 text-white backdrop-blur-md text-sm font-semibold rounded-full border border-white/20">2026</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-4 leading-tight">
            Sistem Manajemen Enterprise
          </h1>
          <p className="text-xl text-neutral-300 max-w-2xl">
            Modernisasi infrastruktur digital untuk mengoptimalkan alur operasional internal secara end-to-end.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container px-4 mx-auto mt-16">
        <div className="flex flex-col lg:flex-row gap-16">
          <div className="lg:w-2/3">
            <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none">
              <h2 className="text-3xl font-bold pb-4 border-b border-neutral-200 dark:border-neutral-800">Tantangan</h2>
              <p>
                Klien menghadapi kendala dalam memonitor operasional secara real-time. Sistem lama mereka berjalan dengan batasan skalabilitas dan sering mengalami downtime. Tantangan utamanya adalah mengintegrasikan sistem yang ada tanpa menghentikan pekerjaan harian (zero-downtime migration).
              </p>
              
              <h2 className="text-3xl font-bold pb-4 border-b border-neutral-200 dark:border-neutral-800 mt-12">Solusi Kami</h2>
              <p>
                Kami merancang ulang keseluruhan arsitektur dengan menggunakan Next.js App Router dipadukan dengan database modern dari Supabase. Kami memastikan bahwa sistem memiliki keamanan lapis ganda dan interface pengguna yang responsif.
              </p>
              
              {/* Dummy Image gallery */}
              <div className="grid sm:grid-cols-2 gap-6 my-12 not-prose">
                <div className="aspect-video bg-neutral-200 dark:bg-neutral-800 rounded-2xl flex items-center justify-center">
                  <span className="text-neutral-400 text-sm font-medium">Dashboard Screenshot</span>
                </div>
                <div className="aspect-video bg-neutral-200 dark:bg-neutral-800 rounded-2xl flex items-center justify-center">
                  <span className="text-neutral-400 text-sm font-medium">Mobile View Screenshot</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/3">
            <div className="bg-white dark:bg-neutral-900 p-8 rounded-3xl border border-neutral-100 dark:border-neutral-800 sticky top-8">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-6">Informasi Proyek</h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <User className="w-5 h-5 text-neutral-400 mt-1" />
                  <div>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">Klien</p>
                    <p className="font-semibold text-neutral-900 dark:text-white mt-1">PT Teknologi Inovatif Nusantara</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <Calendar className="w-5 h-5 text-neutral-400 mt-1" />
                  <div>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">Durasi Pengerjaan</p>
                    <p className="font-semibold text-neutral-900 dark:text-white mt-1">3 Bulan (Q1 2026)</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Code className="w-5 h-5 text-neutral-400 mt-1" />
                  <div>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">Teknologi</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-2.5 py-1 bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold rounded-md text-neutral-700 dark:text-neutral-300">Next.js</span>
                      <span className="px-2.5 py-1 bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold rounded-md text-neutral-700 dark:text-neutral-300">Tailwind CSS</span>
                      <span className="px-2.5 py-1 bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold rounded-md text-neutral-700 dark:text-neutral-300">Supabase</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-neutral-100 dark:border-neutral-800">
                <a href="#" className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold transition-colors">
                  Kunjungi Website
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
