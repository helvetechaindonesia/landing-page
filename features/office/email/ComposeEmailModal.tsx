"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Send, X } from "lucide-react";
import {
  FieldLabel,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface ComposeEmailModalProps {
  fromAddress: string;
  onClose: () => void;
  onSent: (provider: string) => Promise<void>;
}

export default function ComposeEmailModal({
  fromAddress,
  onClose,
  onSent,
}: ComposeEmailModalProps) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, bodyText }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal mengirim email.");
        setSending(false);
        return;
      }
      await onSent(json.provider || "smtp");
      onClose();
    } catch {
      setError("Gagal terhubung ke server email.");
      setSending(false);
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
      <div className="w-full max-w-2xl max-h-[92dvh] rounded-t-[1.75rem] sm:rounded-[1.75rem] bg-white border border-zinc-200/95 shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-base font-bold text-zinc-900">
              Tulis Email Baru
            </h3>
            <p className="font-mono text-[10px] text-zinc-400">
              Dari: {fromAddress}
            </p>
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

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-4 overflow-y-auto editorial-scroll pwa-safe-bottom"
        >
          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <FieldLabel label="Kepada (Email Penerima)" />
            <input
              type="email"
              required
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="klien@perusahaan.com"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel label="Subjek" />
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Tindak Lanjut Proposal Sistem Safron"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel label="Isi Pesan" />
            <textarea
              rows={8}
              required
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Tulis pesan Anda di sini..."
              className={textareaClass}
            />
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
              disabled={sending}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mengirim...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Email</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
