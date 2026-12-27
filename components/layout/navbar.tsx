"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/helvetecha-data";

interface NavbarProps {
  onNav?: (section: "services" | "projects" | "workflow" | "about") => void;
}

export default function Navbar({ onNav }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (
    section: "services" | "projects" | "workflow" | "about"
  ) => {
    setIsOpen(false);
    if (onNav) {
      onNav(section);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 z-50 transition-all duration-300 flex justify-center ${
        isScrolled ? "top-3 px-4" : "top-0"
      }`}
    >
      <nav
        className={`transition-all duration-300 ease-out flex justify-between items-center relative z-20 w-full ${
          isScrolled
            ? "max-w-5xl bg-white/90 backdrop-blur-xl shadow-[0_12px_36px_-14px_rgba(24,24,27,0.12)] border border-zinc-200/90 rounded-full py-2.5 px-6 sm:px-8"
            : "max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-4 bg-white/60 backdrop-blur-md border-b border-zinc-900/[0.06]"
        }`}
      >
        <Link
          href="/about"
          className="text-xl sm:text-2xl font-bold tracking-tighter text-zinc-900 hover:opacity-80 transition-opacity"
        >
          {BRAND.wordmarkPrefix}
          <span className="text-emerald-600">{BRAND.wordmarkAccent}</span>.
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          {onNav ? (
            <button
              type="button"
              onClick={() => handleLinkClick("about")}
              className="text-xs font-semibold text-zinc-600 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              Tentang Kami
            </button>
          ) : (
            <Link
              href="/"
              className="text-xs font-semibold text-zinc-600 hover:text-emerald-700 transition-colors"
            >
              Beranda
            </Link>
          )}

          <a
            href={BRAND.waConsultationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-zinc-900 hover:bg-emerald-700 text-white px-5 py-2 rounded-full transition-colors duration-300"
          >
            <span>Konsultasi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Mobile Toggle Button */}
        <button
          type="button"
          className="md:hidden p-2 -mr-2 text-zinc-900 hover:text-emerald-700 transition-colors cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Menu"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Dropdown */}
      <div
        className={`md:hidden absolute top-0 left-0 w-full bg-white/98 backdrop-blur-xl border-b border-zinc-200 shadow-xl transition-all duration-300 ease-in-out pb-6 pt-20 px-6 flex flex-col gap-4 z-10 ${
          isOpen
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        {onNav ? (
          <button
            type="button"
            onClick={() => handleLinkClick("about")}
            className="text-left text-base font-semibold text-zinc-900 border-b border-zinc-100 pb-3"
          >
            Tentang Kami
          </button>
        ) : (
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="text-left text-base font-semibold text-zinc-900 border-b border-zinc-100 pb-3"
          >
            Beranda
          </Link>
        )}
        <a
          href={BRAND.waConsultationUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setIsOpen(false)}
          className="inline-flex items-center gap-1.5 text-base font-semibold text-emerald-700"
        >
          <span>Konsultasi (WA)</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </header>
  );
}
