"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FolderKanban, FileText, Globe, LogOut, Monitor, ArrowLeft } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isDesktop, setIsDesktop] = useState(true);

  // Dynamically check window size on client
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024); // enforcing min-width 1024px for desktop
    };
    handleResize(); // run once initially
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Konten Website', href: '/dashboard/content', icon: FileText },
    { name: 'Manajemen Proyek', href: '/dashboard/projects', icon: FolderKanban },
  ];

  // Mobile / Tablet Warning View (Fintech Aesthetic)
  if (!isDesktop) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen w-full bg-zinc-950 text-white p-8 text-center select-none">
        {/* Ambient subtle glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.05)_0%,transparent_60%)] pointer-events-none" />

        <div className="relative z-10 max-w-sm flex flex-col items-center gap-6 bg-zinc-900/60 border border-zinc-800/80 rounded-[2.5rem] p-8 backdrop-blur-md shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
            <Monitor className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-lg font-extrabold text-white tracking-tight leading-tight">
              Tampilan tidak memenuhi syarat pengeditan
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Dashboard Manajemen Helvetecha hanya dapat diakses melalui perangkat **Desktop / Layar Lebar** (min. 1024px) demi menjaga presisi data dan kemudahan pengeditan.
            </p>
          </div>

          <Link 
            href="/"
            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-800 bg-zinc-950/80 text-xs font-semibold text-zinc-400 hover:text-white hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all duration-300"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  // Desktop View
  return (
    <div className="flex min-h-screen bg-zinc-950 text-white font-sans overflow-x-hidden selection:bg-emerald-500/30">
      
      {/* Sidebar (Premium Dark Theme) */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900/40 backdrop-blur-md flex flex-col sticky top-0 h-screen shrink-0">
        <div className="p-6 border-b border-zinc-800">
          <Link href="/" className="text-xl font-black tracking-[0.1em] flex items-center gap-2.5 uppercase">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-zinc-950 font-black text-sm shadow-[0_0_15px_rgba(16,185,129,0.3)]">H</div>
            helve<span className="text-emerald-400">techa</span>
          </Link>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive 
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.08)]' 
                    : 'text-zinc-400 border border-transparent hover:bg-zinc-800/50 hover:text-white'
                }`}
              >
                <item.icon size={18} />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <Link 
            href="/"
            className="flex items-center gap-3 px-4 py-3 w-full text-rose-400 font-semibold hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-xl transition-all"
          >
            <LogOut size={18} />
            <span className="text-sm">Keluar ke Beranda</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow relative overflow-y-auto h-screen bg-zinc-950 p-10">
        {children}
      </main>
    </div>
  );
}