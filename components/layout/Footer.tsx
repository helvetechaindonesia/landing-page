import Link from 'next/link';
import { MessageSquare } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 pt-20 pb-8 relative overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center justify-center text-center">
          {/* WhatsApp Quick Order Section (Hidden on Mobile) */}
          <div className="hidden md:block mb-16 max-w-lg w-full p-8 rounded-3xl border border-emerald-500/20 bg-emerald-950/10 backdrop-blur-md shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2">Pemesanan Instan via WhatsApp</h3>
            <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
              Mulai diskusikan proyek digital impian Anda secara instan bersama tim desainer dan insinyur kami.
            </p>
            <a
              href="https://wa.me/6281234567890?text=Halo%20Helvetecha%20Digital%20Solusi,%20saya%20tertarik%20untuk%20melakukan%20pemesanan%20layanan%20sistem%20dan%20partnership."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-zinc-950 font-bold tracking-wide text-sm md:text-base shadow-lg shadow-emerald-500/20 transition-all duration-300 transform hover:scale-105"
            >
              <MessageSquare className="w-5 h-5 fill-current" />
              Konsultasi Instan Sekarang
            </a>
          </div>

          {/* Logo / Brand Name */}
          <h2 className="text-2xl font-bold text-white mb-4 tracking-widest uppercase">
            Helvetecha
          </h2>

          {/* Slogan as closing statement */}
          <p className="text-xl md:text-2xl font-light text-zinc-500 italic mb-12 max-w-2xl">
            &ldquo;i don't think you are more perfect than helvetecha&rdquo;
          </p>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-zinc-400 mb-12">
            <Link href="#services" className="hover:text-emerald-400 transition-colors">Layanan</Link>
            <Link href="#workflow" className="hover:text-emerald-400 transition-colors">Etika & Alur Kerja</Link>
            <Link href="#partners" className="hover:text-emerald-400 transition-colors">Mitra</Link>
            <Link href="https://wa.me/6281234567890" className="hover:text-emerald-400 transition-colors">Hubungi Kami</Link>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-zinc-600">
            &copy; {new Date().getFullYear()} PT Helvetecha Digital Solusi. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-zinc-600">
            <Link href="/privacy" className="hover:text-zinc-400">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-zinc-400">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

