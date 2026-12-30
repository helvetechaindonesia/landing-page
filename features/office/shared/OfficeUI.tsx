"use client";

import { useRef, useState } from "react";
import { Loader2, Save, Upload } from "lucide-react";

export function SectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-6 sm:p-7 shadow-[0_8px_24px_-16px_rgba(24,24,27,0.08)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
        <div>
          <h3 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-zinc-900">
            {title}
          </h3>
          {description && (
            <p className="text-xs sm:text-[13px] text-zinc-500 mt-0.5">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function FieldLabel({
  label,
  hint,
}: {
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <label className="text-xs font-semibold text-zinc-700">{label}</label>
      {hint && (
        <span className="font-mono text-[10px] text-zinc-400">{hint}</span>
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl bg-[#F7F7F5] border border-zinc-200/90 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:border-emerald-600 focus:outline-none transition-colors";

export const textareaClass =
  "w-full rounded-xl bg-[#F7F7F5] border border-zinc-200/90 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:border-emerald-600 focus:outline-none transition-colors leading-relaxed resize-y";

export function SaveButton({
  onClick,
  saving,
  label = "Simpan Perubahan",
}: {
  onClick: () => void;
  saving: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={saving}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
    >
      {saving ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Save className="w-4 h-4" />
      )}
      <span>{saving ? "Menyimpan..." : label}</span>
    </button>
  );
}

const RASTER_COMPRESS_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

async function compressImageToWebP(file: File): Promise<File> {
  if (!RASTER_COMPRESS_TYPES.has(file.type) || file.size < 120 * 1024) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 2000;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.88)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

const DIRECT_UPLOAD_THRESHOLD_BYTES = 4 * 1024 * 1024;

export function FileUploadButton({
  accept,
  label,
  onUploaded,
}: {
  accept: string;
  label: string;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    setError(null);
    try {
      const file = await compressImageToWebP(rawFile);

      // Large media (e.g. MP4 > 4 MB) bypasses Vercel's 4.5 MB serverless body limit via signed Supabase upload
      if (file.size > DIRECT_UPLOAD_THRESHOLD_BYTES) {
        const signRes = await fetch("/api/cms/upload/signed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: file.name,
            size: file.size,
            type: file.type,
          }),
        });
        const signJson = (await signRes.json().catch(() => null)) as {
          ok?: boolean;
          signedUrl?: string;
          url?: string;
          contentType?: string;
          error?: string;
        } | null;

        if (!signRes.ok || !signJson?.ok || !signJson.signedUrl || !signJson.url) {
          setError(signJson?.error || "Gagal menyiapkan unggahan file besar.");
          return;
        }

        const putRes = await fetch(signJson.signedUrl, {
          method: "PUT",
          headers: {
            "Content-Type":
              signJson.contentType || file.type || "application/octet-stream",
            "x-upsert": "false",
          },
          body: file,
        });

        if (!putRes.ok) {
          setError(`Upload langsung gagal (HTTP ${putRes.status}).`);
          return;
        }

        onUploaded(signJson.url);
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/cms/upload", {
        method: "POST",
        body: formData,
      });

      if (res.status === 413) {
        setError("Ukuran file melebihi batas unggah server.");
        return;
      }

      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        url?: string;
        error?: string;
      } | null;
      if (res.ok && json?.ok && json.url) {
        onUploaded(json.url);
      } else {
        setError(json?.error || "Upload gagal.");
      }
    } catch {
      setError("Gagal mengunggah file.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
      >
        {uploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Upload className="w-3.5 h-3.5" />
        )}
        <span>{uploading ? "Mengunggah..." : label}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
      {error && <span className="text-[11px] text-rose-600">{error}</span>}
    </div>
  );
}
