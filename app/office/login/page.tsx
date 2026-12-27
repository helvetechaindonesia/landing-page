"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

const SAVED_EMAIL_KEY = "hv_office_saved_email";

export default function OfficeLoginPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const handleBackToMainSite = () => {
    const { protocol, host } = window.location;
    if (host.startsWith("office.")) {
      window.location.assign(`${protocol}//${host.replace(/^office\./, "")}`);
    } else {
      window.location.assign("/");
    }
  };

  useEffect(() => {
    // Hydrate remembered email cleanly into DOM input if user previously checked "Ingat Saya"
    try {
      const saved = window.localStorage.getItem(SAVED_EMAIL_KEY);
      if (saved && emailInputRef.current && !emailInputRef.current.value) {
        emailInputRef.current.value = saved;
      }
    } catch {
      // Ignore storage access errors
    }

    // Solid physical entrance animation (no opacity fade)
    const ctx = gsap.context(() => {
      if (leftRef.current) {
        gsap.from(leftRef.current, {
          y: 20,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
      if (cardRef.current) {
        gsap.from(cardRef.current, {
          y: 30,
          scale: 0.985,
          duration: 0.5,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
    });

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const activeEmail = (emailInputRef.current?.value || "").trim();

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: activeEmail,
          password,
          rememberMe,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setErrorMsg(
          json.error || "Email atau kata sandi tidak sesuai. Silakan coba lagi."
        );
        setSubmitting(false);
        return;
      }

      // "Ingat Saya" saves email preference for next sign-in; session itself always runs automatically via HttpOnly cookies
      try {
        if (rememberMe) {
          window.localStorage.setItem(SAVED_EMAIL_KEY, activeEmail);
        } else {
          window.localStorage.removeItem(SAVED_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors
      }

      const params = new URLSearchParams(window.location.search);
      const nextParam = params.get("next");
      const isOfficeHost = window.location.host.startsWith("office.");
      const safeNext =
        nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
          ? nextParam
          : isOfficeHost
            ? "/"
            : "/office";

      window.location.assign(safeNext);
    } catch {
      setErrorMsg("Gagal terhubung ke server autentikasi. Periksa koneksi Anda.");
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-dvh lg:h-dvh lg:overflow-hidden studio-canvas-bg text-zinc-900 flex flex-col justify-between selection:bg-emerald-600 selection:text-white">
      {/* Subtle Swiss Architectural Grid Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(24,24,27,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.032) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Enlarged Seamless Bottom-Left Studio Visual Accent (Dynamic & Alive) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block fixed bottom-[-1%] left-[-6%] w-[66vw] max-w-[1040px] h-[74vh] max-h-[760px] z-0 select-none"
      >
        <Image
          src="/images/hero_tailor_transparent.png"
          alt=""
          fill
          priority
          sizes="66vw"
          className="object-contain object-bottom"
        />
      </div>

      {/* Top Swiss Editorial Bar */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-6 sm:pt-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl font-bold tracking-tighter text-zinc-900">
            helve<span className="text-emerald-600">techa</span>.
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
            OFFICE
          </span>
        </div>

        <button
          type="button"
          onClick={handleBackToMainSite}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-zinc-200/90 hover:border-zinc-900 text-xs font-semibold text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Situs Utama</span>
        </button>
      </header>

      {/* Main Split Stage */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 py-8 lg:py-0 flex items-stretch lg:items-center">
        <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
          {/* Left 7 Columns — Slightly Lowered Main Title Layered Dynamically Above Photo */}
          <section
            ref={leftRef}
            className="relative z-20 lg:col-span-7 lg:self-start lg:pt-16 xl:pt-24 space-y-4"
          >
            <h1 className="text-4xl sm:text-5xl xl:text-[3.65rem] leading-[1.04] tracking-[-0.035em] text-zinc-900">
              <span className="block font-medium text-zinc-700">
                Kendali Penuh
              </span>
              <span className="block mt-1">
                <span className="font-bold text-zinc-900">Ekosistem </span>
                <span className="font-extrabold text-emerald-600">
                  Helvetecha.
                </span>
              </span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-lg">
              Satu ruang kerja presisi untuk mengelola seluruh lini produk,
              alur kemitraan, perpustakaan dokumentasi, dan identitas digital{" "}
              <span className="font-semibold text-zinc-800">
                PT Helvetecha Digital Solusi
              </span>
              .
            </p>
          </section>

          {/* Right 5 Columns — Clean Minimalist Login Vault Card */}
          <section className="lg:col-span-5">
            <div
              ref={cardRef}
              className="rounded-[2rem] bg-white border border-zinc-200/95 p-7 sm:p-9 shadow-[0_32px_72px_-28px_rgba(24,24,27,0.16)] space-y-6"
            >
              {/* Card Header */}
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-zinc-900">
                  Masuk ke Helvetecha Office
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                  Autentikasi akun administrator untuk mengelola CMS &amp; aset
                  digital.
                </p>
              </div>

              {/* Error Banner */}
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="office-email"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500"
                  >
                    Email Administrator
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={emailInputRef}
                      id="office-email"
                      type="email"
                      required
                      autoComplete="email"
                      defaultValue=""
                      placeholder="angga@helvetecha.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="office-password"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="office-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword
                          ? "Sembunyikan kata sandi"
                          : "Tampilkan kata sandi"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Clean Minimalist "Ingat Saya" Checkbox */}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={rememberMe}
                  onClick={() => setRememberMe((v) => !v)}
                  className="inline-flex items-center gap-2.5 pt-1 text-left cursor-pointer group"
                >
                  <span
                    className={`w-4 h-4 rounded-md flex items-center justify-center border transition-colors ${
                      rememberMe
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-white border-zinc-300 group-hover:border-zinc-500 text-transparent"
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                  <span className="text-xs font-medium text-zinc-600 group-hover:text-zinc-900 transition-colors">
                    Ingat Saya
                  </span>
                </button>

                {/* Solid Submit CTA (No Gradients) */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 disabled:bg-zinc-400 text-white text-sm font-bold transition-colors cursor-pointer mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memverifikasi Sesi...</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk ke Workspace</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom-Right Copyright Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pb-5 flex items-center justify-end text-right">
        <span className="text-[11px] text-zinc-500">
          © {new Date().getFullYear()} PT Helvetecha Digital Solusi. Seluruh hak
          cipta dilindungi.
        </span>
      </footer>
    </div>
  );
}
