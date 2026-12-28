"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Cookie,
  KeyRound,
  LogOut,
  MonitorSmartphone,
} from "lucide-react";
import type { OfficeSessionInfo } from "@/domain/types";
import {
  FieldLabel,
  SectionCard,
  inputClass,
} from "@/features/office/shared/OfficeUI";

interface SessionSecurityEditorProps {
  fallbackEmail: string;
  sessionInfo?: OfficeSessionInfo | null;
  onLogout?: () => void;
  onPasswordChanged?: () => void;
}

export default function SessionSecurityEditor({
  fallbackEmail,
  sessionInfo,
  onLogout,
  onPasswordChanged,
}: SessionSecurityEditorProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdFeedback(null);

    if (newPassword.length < 8) {
      setPwdFeedback({
        type: "err",
        text: "Kata sandi baru minimal 8 karakter.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdFeedback({
        type: "err",
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setPwdLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        loggedOut?: boolean;
        message?: string;
        error?: string;
      };

      if (res.ok && json.ok) {
        setPwdFeedback({
          type: "ok",
          text:
            json.message ||
            "Kata sandi berhasil diperbarui. Mengalihkan ke halaman masuk...",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        // Point 7: Automatic logout & redirect with notification banner
        if (json.loggedOut && onPasswordChanged) {
          window.setTimeout(() => {
            onPasswordChanged();
          }, 1600);
        }
      } else {
        setPwdFeedback({
          type: "err",
          text: json.error || "Gagal memperbarui kata sandi.",
        });
      }
    } catch {
      setPwdFeedback({
        type: "err",
        text: "Tidak dapat terhubung ke server autentikasi.",
      });
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <SectionCard
      title="Keamanan Sesi, Perangkat Aktif & Kata Sandi"
      description="Batas 1 perangkat aktif per akun, kebijakan cookie HttpOnly, dan pembaruan kata sandi otomatis logout."
      action={
        onLogout ? (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Akhiri Sesi</span>
          </button>
        ) : undefined
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            Akun Terautentikasi
          </p>
          <p className="text-xs sm:text-sm font-bold text-zinc-900 mt-1 truncate">
            {sessionInfo?.user?.email || fallbackEmail}
          </p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
            ● Role {sessionInfo?.user?.access || "Owner"} · Terverifikasi
          </p>
        </div>

        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 flex items-center gap-1.5">
            <MonitorSmartphone className="w-3 h-3 text-emerald-700" />
            <span>Sesi Perangkat Tunggal</span>
          </p>
          <p className="text-xs sm:text-sm font-bold text-zinc-900 mt-1 truncate">
            {sessionInfo?.session?.deviceLabel || "Perangkat Saat Ini"}
          </p>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Login di perangkat lain otomatis mengeluarkan sesi ini
          </p>
        </div>

        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 flex items-center gap-1.5">
            <Cookie className="w-3 h-3 text-emerald-700" />
            <span>Masa Berlaku Cookie</span>
          </p>
          <p className="text-xs sm:text-sm font-bold text-zinc-900 mt-1">
            {sessionInfo?.session?.maxAgeLabel || "HttpOnly Aktif"}
          </p>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            {sessionInfo?.session?.cookiePolicy || "HttpOnly · SameSite=Lax"}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleChangePassword}
        className="pt-4 border-t border-zinc-100 space-y-4"
      >
        <div>
          <h4 className="text-sm font-bold text-zinc-900">
            Ubah Kata Sandi Akun
          </h4>
          <p className="text-xs text-zinc-500 mt-0.5">
            Setelah kata sandi berhasil diperbarui, sesi akan otomatis logout
            dan Anda diminta masuk kembali dengan kata sandi baru.
          </p>
        </div>

        {pwdFeedback && (
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
              pwdFeedback.type === "ok"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                : "bg-rose-50 border border-rose-200 text-rose-800"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{pwdFeedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <FieldLabel label="Kata Sandi Saat Ini" />
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kata Sandi Baru" hint="Min. 8 karakter" />
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Konfirmasi Kata Sandi" />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pwdLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 disabled:bg-zinc-400 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{pwdLoading ? "Memperbarui..." : "Perbarui Kata Sandi"}</span>
          </button>
        </div>
      </form>
    </SectionCard>
  );
}
