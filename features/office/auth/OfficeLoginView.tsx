"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import OfficeDesktopOnlyNotice from "@/features/office/shared/OfficeDesktopOnlyNotice";
import { useSiteCMS } from "@/state/cms-context";

const SAVED_EMAIL_KEY = "hv_office_saved_email";

type LoginMode = "login" | "verify_2fa" | "forgot_request" | "forgot_verify";

interface OfficeLoginViewProps {
  initialNotice?: string;
}

function resolveInitialNotice(notice?: string): {
  type: "ok" | "warn";
  text: string;
} | null {
  if (notice === "password_changed") {
    return {
      type: "ok",
      text: "Kata sandi berhasil diperbarui. Demi keamanan, sesi lama telah diakhiri—silakan masuk kembali dengan kata sandi baru Anda.",
    };
  }
  if (notice === "session_replaced") {
    return {
      type: "warn",
      text: "Sesi Anda di perangkat ini otomatis diakhiri karena akun ini masuk dari perangkat lain (batas 1 perangkat aktif).",
    };
  }
  return null;
}

export default function OfficeLoginView({
  initialNotice,
}: OfficeLoginViewProps) {
  const { cms } = useSiteCMS();
  const [mode, setMode] = useState<LoginMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // OTP & Reset Password state
  const [challengeId, setChallengeId] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeBanner, setNoticeBanner] = useState<{
    type: "ok" | "warn";
    text: string;
  } | null>(() => resolveInitialNotice(initialNotice));

  const cardRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);

  const handleBackToMainSite = () => {
    const { protocol, host } = window.location;
    if (host.startsWith("office.")) {
      window.location.assign(`${protocol}//${host.replace(/^office\./, "")}`);
    } else {
      window.location.assign("/");
    }
  };

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(SAVED_EMAIL_KEY);
        if (saved) {
          setEmail(saved);
          setRememberMe(true);
        }
      } catch {
        // Ignore storage access errors
      }
    });

    const ctx = gsap.context(() => {
      if (leftRef.current) {
        gsap.from(leftRef.current, {
          y: 18,
          duration: 0.42,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
      if (cardRef.current) {
        gsap.from(cardRef.current, {
          y: 26,
          scale: 0.985,
          duration: 0.46,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const redirectAfterLogin = () => {
    try {
      if (rememberMe) {
        window.localStorage.setItem(SAVED_EMAIL_KEY, email.trim());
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
  };

  const handlePrimaryLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setDevCodeHint(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        requires2FA?: boolean;
        challengeId?: string;
        maskedEmail?: string;
        devCode?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setErrorMsg(
          json.error || "Email atau kata sandi tidak sesuai. Silakan coba lagi."
        );
        setSubmitting(false);
        return;
      }

      if (json.requires2FA) {
        setChallengeId(json.challengeId || "");
        setMaskedEmail(json.maskedEmail || email.trim());
        setOtpCode("");
        setDevCodeHint(json.devCode || null);
        setMode("verify_2fa");
        setSubmitting(false);
        return;
      }

      redirectAfterLogin();
    } catch {
      setErrorMsg(
        "Gagal terhubung ke server autentikasi. Periksa koneksi Anda."
      );
      setSubmitting(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId,
          email: email.trim(),
          password,
          code: otpCode.trim(),
          rememberMe,
        }),
      });

      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Kode verifikasi tidak valid.");
        setSubmitting(false);
        return;
      }

      redirectAfterLogin();
    } catch {
      setErrorMsg("Gagal memverifikasi kode 2FA.");
      setSubmitting(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setDevCodeHint(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        challengeId?: string;
        maskedEmail?: string;
        devCode?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Gagal mengirim kode reset kata sandi.");
        setSubmitting(false);
        return;
      }

      setChallengeId(json.challengeId || "");
      setMaskedEmail(json.maskedEmail || email.trim());
      setOtpCode("");
      setNewPassword("");
      setConfirmNewPassword("");
      setDevCodeHint(json.devCode || null);
      setMode("forgot_verify");
      setSubmitting(false);
    } catch {
      setErrorMsg("Gagal menghubungi server reset kata sandi.");
      setSubmitting(false);
    }
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId,
          email: email.trim(),
          code: otpCode.trim(),
          newPassword,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Gagal mengatur ulang kata sandi.");
        setSubmitting(false);
        return;
      }

      setNoticeBanner({
        type: "ok",
        text:
          json.message ||
          "Kata sandi berhasil diatur ulang. Silakan masuk dengan kata sandi baru Anda.",
      });
      setPassword("");
      setOtpCode("");
      setDevCodeHint(null);
      setMode("login");
      setSubmitting(false);
    } catch {
      setErrorMsg("Gagal menghubungi server.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <OfficeDesktopOnlyNotice />
      <div className="hidden lg:flex relative min-h-dvh lg:h-dvh lg:overflow-hidden studio-canvas-bg text-zinc-900 flex-col justify-between selection:bg-emerald-600 selection:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(24,24,27,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.032) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block fixed bottom-[-1%] left-[-6%] w-[66vw] max-w-[1040px] h-[74vh] max-h-[760px] z-0 select-none"
      >
        <Image
          src={cms.hero.heroImage || "/images/hero_tailor_transparent.png"}
          alt=""
          fill
          priority
          unoptimized={(cms.hero.heroImage || "").startsWith("/uploads/")}
          sizes="66vw"
          className="object-contain object-bottom"
        />
      </div>

      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-6 lg:pt-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl sm:text-2xl font-bold tracking-tighter text-zinc-900">
            {cms.brand.wordmarkPrefix}
            <span className="text-emerald-600">{cms.brand.wordmarkAccent}</span>
            .
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] px-2 sm:px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
            OFFICE
          </span>
        </div>

        <button
          type="button"
          onClick={handleBackToMainSite}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-full bg-white border border-zinc-200/90 hover:border-zinc-900 text-xs font-semibold text-zinc-700 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Kembali ke Situs Utama</span>
          <span className="sm:hidden">Situs</span>
        </button>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8 lg:py-0 flex items-center">
        <div className="w-full lg:h-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start lg:items-center">
          <section
            ref={leftRef}
            className="relative z-20 lg:col-span-7 lg:self-start lg:pt-16 xl:pt-24 space-y-2.5 sm:space-y-4 text-center lg:text-left"
          >
            <h1 className="text-[1.85rem] sm:text-5xl xl:text-[3.65rem] leading-[1.06] tracking-[-0.035em] text-zinc-900">
              <span className="block font-medium text-zinc-700 text-lg sm:text-3xl xl:text-[2.45rem]">
                Kendali Penuh
              </span>
              <span className="block mt-0.5 sm:mt-1">
                <span className="font-bold text-zinc-900">Ekosistem </span>
                <span className="font-extrabold text-emerald-600">
                  Helvetecha.
                </span>
              </span>
            </h1>

            <p className="hidden sm:block text-sm sm:text-base text-zinc-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Satu ruang kerja presisi untuk mengelola seluruh lini produk, alur
              kemitraan, perpustakaan dokumentasi, dan identitas digital{" "}
              <span className="font-semibold text-zinc-800">
                {cms.brand.legalName}
              </span>
              .
            </p>
          </section>

          <section className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
            <div
              ref={cardRef}
              className="rounded-[1.75rem] sm:rounded-[2rem] bg-white border border-zinc-200/95 p-6 sm:p-9 shadow-[0_24px_64px_-24px_rgba(24,24,27,0.16)] space-y-5"
            >
              {/* Status Notice Banner */}
              {noticeBanner && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium ${
                    noticeBanner.type === "ok"
                      ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border border-amber-200 text-amber-900"
                  }`}
                >
                  {noticeBanner.type === "ok" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <span>{noticeBanner.text}</span>
                </div>
              )}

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

              {/* Dev Outbox OTP Preview Banner */}
              {devCodeHint && (
                <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 px-4 py-3 text-xs text-emerald-900">
                  <p className="font-bold">Mode Uji Lokal</p>
                  <p className="mt-0.5">
                    Kode verifikasi Anda:{" "}
                    <span className="font-mono font-black tracking-widest text-emerald-700 text-sm">
                      {devCodeHint}
                    </span>
                  </p>
                </div>
              )}

              {/* MODE 1: STANDARD LOGIN */}
              {mode === "login" && (
                <>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-zinc-900">
                      Masuk ke Helvetecha Office
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                      Autentikasi akun tim untuk mengakses ruang kerja
                      Helvetecha.
                    </p>
                  </div>

                  <form onSubmit={handlePrimaryLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="office-email"
                        className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500"
                      >
                        Email Akun
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="office-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="angga@helvetecha.tech"
                          className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="office-password"
                          className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500"
                        >
                          Kata Sandi
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMsg(null);
                            setNoticeBanner(null);
                            setDevCodeHint(null);
                            setMode("forgot_request");
                          }}
                          className="text-xs font-semibold text-zinc-500 hover:text-emerald-700 transition-colors cursor-pointer"
                        >
                          Lupa kata sandi?
                        </button>
                      </div>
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
                          className="w-full pl-10 pr-12 py-3.5 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={
                            showPassword
                              ? "Sembunyikan kata sandi"
                              : "Tampilkan kata sandi"
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={rememberMe}
                      onClick={() => setRememberMe((v) => !v)}
                      className="inline-flex items-center gap-2.5 py-1 text-left cursor-pointer group"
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

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 disabled:bg-zinc-400 text-white text-sm font-bold transition-colors cursor-pointer mt-2"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Memverifikasi Akun...</span>
                        </>
                      ) : (
                        <>
                          <span>Masuk ke Workspace</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}

              {/* MODE 2: 2FA LOGIN OTP ONLY (NO PASSWORD RESET) */}
              {mode === "verify_2fa" && (
                <>
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                        Verifikasi 2 Langkah · Login
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-zinc-900">
                      Masukkan Kode Masuk
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                      Kami mengirim kode 6 digit ke{" "}
                      <strong className="text-zinc-800">{maskedEmail}</strong>.
                      Masukkan kode tersebut untuk langsung masuk ke Office.
                    </p>
                  </div>

                  <form onSubmit={handleVerify2FA} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="otp-2fa"
                        className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500"
                      >
                        Kode Verifikasi 6 Digit
                      </label>
                      <input
                        id="otp-2fa"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        autoFocus
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(
                            e.target.value.replace(/\D/g, "").slice(0, 6)
                          )
                        }
                        placeholder="000000"
                        className="w-full py-4 px-4 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 font-mono text-2xl font-bold tracking-[0.35em] text-center text-zinc-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || otpCode.length !== 6}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-300 text-white text-sm font-bold transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Memverifikasi Kode...</span>
                        </>
                      ) : (
                        <>
                          <span>Konfirmasi &amp; Masuk</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setDevCodeHint(null);
                          setOtpCode("");
                          setMode("login");
                        }}
                        className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 cursor-pointer py-1"
                      >
                        ← Kembali ke Login
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={(e) => void handlePrimaryLogin(e)}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer py-1"
                      >
                        Kirim Ulang Kode
                      </button>
                    </div>
                  </form>
                </>
              )}

              {/* MODE 3: FORGOT PASSWORD — REQUEST RESET CODE */}
              {mode === "forgot_request" && (
                <>
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                      <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                        Pemulihan Lupa Sandi
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-zinc-900">
                      Reset Kata Sandi
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                      Khusus jika Anda lupa kata sandi. Kami akan mengirim kode
                      pemulihan 6 digit ke email akun Anda.
                    </p>
                  </div>

                  <form onSubmit={handleForgotRequest} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="forgot-email"
                        className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500"
                      >
                        Email Terdaftar
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="forgot-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="angga@helvetecha.tech"
                          className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 text-sm text-zinc-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-zinc-900 hover:bg-emerald-700 disabled:bg-zinc-400 text-white text-sm font-bold transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Mengirim Kode Pemulihan...</span>
                        </>
                      ) : (
                        <>
                          <span>Kirim Kode Reset Sandi</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setDevCodeHint(null);
                        setMode("login");
                      }}
                      className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 cursor-pointer py-1"
                    >
                      ← Kembali ke Login
                    </button>
                  </form>
                </>
              )}

              {/* MODE 4: FORGOT PASSWORD — ENTER RESET OTP & SET NEW PASSWORD */}
              {mode === "forgot_verify" && (
                <>
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                      <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                        Pemulihan Lupa Sandi
                      </span>
                    </div>
                    <h2 className="text-xl font-bold tracking-[-0.025em] text-zinc-900">
                      Buat Kata Sandi Baru
                    </h2>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Masukkan kode pemulihan 6 digit dari{" "}
                      <strong className="text-zinc-800">{maskedEmail}</strong>{" "}
                      lalu tentukan kata sandi baru Anda.
                    </p>
                  </div>

                  <form onSubmit={handleForgotReset} className="space-y-3.5">
                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1">
                        Kode Pemulihan 6 Digit
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(
                            e.target.value.replace(/\D/g, "").slice(0, 6)
                          )
                        }
                        placeholder="000000"
                        className="w-full py-3 px-4 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 font-mono text-xl font-bold tracking-[0.3em] text-center text-zinc-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1">
                        Kata Sandi Baru (Min. 8 Karakter)
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-4 pr-12 py-3 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 text-sm text-zinc-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((v) => !v)}
                          aria-label="Tampilkan sandi baru"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                        >
                          {showNewPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1">
                        Konfirmasi Kata Sandi Baru
                      </label>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 text-sm text-zinc-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || otpCode.length !== 6}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-300 text-white text-sm font-bold transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Menyimpan Kata Sandi...</span>
                        </>
                      ) : (
                        <span>Simpan Kata Sandi Baru</span>
                      )}
                    </button>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setMode("login");
                        }}
                        className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 cursor-pointer py-1"
                      >
                        ← Kembali ke Login
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={(e) => void handleForgotRequest(e)}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer py-1"
                      >
                        Kirim Ulang Kode
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pb-4 sm:pb-5 flex items-center justify-end text-right">
        <span className="text-[11px] text-zinc-500">
          © {new Date().getFullYear()} {cms.brand.legalName}. Seluruh hak cipta
          dilindungi.
        </span>
      </footer>
    </div>
    </>
  );
}
