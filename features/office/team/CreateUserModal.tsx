"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MailCheck,
  ShieldCheck,
  X,
} from "lucide-react";
import { OFFICE_ROLES, type OfficeRole } from "@/domain/types";
import { FieldLabel, inputClass } from "@/features/office/shared/OfficeUI";

interface CreateUserModalProps {
  onClose: () => void;
  onCreated: () => Promise<void>;
}

export default function CreateUserModal({
  onClose,
  onCreated,
}: CreateUserModalProps) {
  const [step, setStep] = useState<"details" | "verify">("details");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [access, setAccess] = useState<OfficeRole>("Product");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");

  const [challengeId, setChallengeId] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDevCodeHint(null);

    if (!name.trim() || !email.trim() || password.length < 8) {
      setError("Nama, email, dan kata sandi (min. 8 karakter) wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/users/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), name: name.trim() }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        challengeId?: string;
        maskedEmail?: string;
        devCode?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal memvalidasi & mengirim kode ke email.");
        setLoading(false);
        return;
      }

      setChallengeId(json.challengeId || "");
      setMaskedEmail(json.maskedEmail || email.trim());
      setDevCodeHint(json.devCode || null);
      setOtpCode("");
      setStep("verify");
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim() || `Tim ${access}`,
          email: email.trim(),
          access,
          password,
          phone: phone.trim(),
          department: department.trim(),
          challengeId,
          verificationCode: otpCode.trim(),
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };

      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal membuat akun tim baru.");
        setLoading(false);
        return;
      }

      await onCreated();
      onClose();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-zinc-950/35 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[92dvh] rounded-t-[1.75rem] sm:rounded-[1.75rem] bg-white border border-zinc-200/95 shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-zinc-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
              {step === "details"
                ? "Langkah 01 · Data Akun & Role"
                : "Langkah 02 · Verifikasi Email Asli"}
            </span>
            <h3 className="text-lg font-bold tracking-[-0.02em] text-zinc-900 mt-0.5">
              Tambah User Helvetecha Office
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-2 rounded-full bg-[#F4F4F2] hover:bg-zinc-200 text-zinc-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto editorial-scroll pwa-safe-bottom">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {devCodeHint && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-900">
              <p className="font-bold">
                Mode Uji Lokal (SMTP/Resend belum diisi di .env.local)
              </p>
              <p className="mt-0.5">
                Kode verifikasi email:{" "}
                <span className="font-mono font-black tracking-widest text-emerald-700 text-sm">
                  {devCodeHint}
                </span>
              </p>
            </div>
          )}

          {step === "details" ? (
            <form onSubmit={handleRequestVerification} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel label="Nama Lengkap" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Raka Mahendra"
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel label="Role Akses" />
                  <select
                    value={access}
                    onChange={(e) => setAccess(e.target.value as OfficeRole)}
                    className={inputClass}
                  >
                    {OFFICE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel label="Jabatan" />
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Product Manager / Growth / Finance"
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel label="Departemen (Opsional)" />
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Product / Market / Finance"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel
                    label="Alamat Email Aktif"
                    hint="Wajib email asli (diverifikasi OTP)"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@helvetecha.tech"
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel label="Kata Sandi Awal" hint="Min. 8 karakter" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <FieldLabel label="Nomor WhatsApp (Opsional)" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812..."
                  className={inputClass}
                />
              </div>

              <div className="rounded-xl bg-[#F7F7F5] border border-zinc-200/80 p-3.5 flex items-start gap-2.5 text-xs text-zinc-600">
                <MailCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Sistem akan memvalidasi domain email (MX record) dan mengirim{" "}
                  <strong className="text-zinc-900">kode 6 digit</strong> ke
                  alamat tersebut untuk memastikan bukan email fiktif sebelum
                  akun dibuat.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full bg-[#F4F4F2] text-xs font-semibold text-zinc-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memvalidasi &amp; Mengirim Kode...</span>
                    </>
                  ) : (
                    <span>Kirim Kode Verifikasi</span>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleConfirmCreate} className="space-y-4">
              <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-600 space-y-1">
                  <p className="font-bold text-zinc-900">
                    Kode verifikasi terkirim ke {maskedEmail}
                  </p>
                  <p>
                    Masukkan kode 6 digit yang diterima di inbox email tersebut
                    untuk mengaktifkan akun <strong>{name}</strong> ({access}).
                  </p>
                </div>
              </div>

              <div>
                <FieldLabel label="Kode Verifikasi 6 Digit" />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  className="w-full py-3.5 px-4 rounded-xl bg-[#F7F7F5] border border-zinc-200/90 font-mono text-2xl font-bold tracking-[0.35em] text-center text-zinc-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep("details");
                  }}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 cursor-pointer"
                >
                  ← Ubah Data
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={(e) => void handleRequestVerification(e)}
                    className="px-4 py-2.5 rounded-full bg-[#F4F4F2] hover:bg-zinc-200/80 text-xs font-semibold text-zinc-700 cursor-pointer"
                  >
                    Kirim Ulang
                  </button>
                  <button
                    type="submit"
                    disabled={loading || otpCode.length !== 6}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-300 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Membuat Akun...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verifikasi &amp; Buat Akun</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
