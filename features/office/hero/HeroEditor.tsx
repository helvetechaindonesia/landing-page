"use client";

import Image from "next/image";
import type { HeroCMS } from "@/domain/types";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface HeroEditorProps {
  hero: HeroCMS;
  saving: boolean;
  onChange: (next: HeroCMS) => void;
  onSave: () => void;
}

export default function HeroEditor({
  hero,
  saving,
  onChange,
  onSave,
}: HeroEditorProps) {
  return (
    <SectionCard
      title="Konten Hero Halaman Utama"
      description="Perubahan langsung tampil di halaman utama (one-page desktop & mobile)."
      action={<SaveButton onClick={onSave} saving={saving} />}
    >
      <div className="rounded-2xl studio-canvas-bg border border-zinc-200/80 p-6 text-center space-y-2">
        <p className="text-sm sm:text-base font-light text-zinc-500">
          {hero.headlineSetupPrefix}{" "}
          <span className="font-medium text-zinc-800">
            {hero.headlineSetupHighlight}
          </span>
        </p>
        <p className="text-2xl sm:text-4xl tracking-[-0.04em] leading-none">
          <span className="font-bold text-zinc-900">
            {hero.headlineActionPrefix}{" "}
          </span>
          <span className="font-black text-emerald-700">
            {hero.headlineActionHighlight}
          </span>
        </p>
        <p className="text-xs text-zinc-500 max-w-xl mx-auto pt-1">
          {hero.subtitle}
        </p>
        <div className="pt-2">
          <span className="inline-block px-5 py-2 rounded-full bg-zinc-900 text-white text-xs font-semibold">
            {hero.ctaLabel} ↗
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FieldLabel label="Baris 1 (Teks Ringan)" />
          <input
            type="text"
            value={hero.headlineSetupPrefix}
            onChange={(e) =>
              onChange({ ...hero, headlineSetupPrefix: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Baris 1 (Sorotan Sedang)" />
          <input
            type="text"
            value={hero.headlineSetupHighlight}
            onChange={(e) =>
              onChange({ ...hero, headlineSetupHighlight: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Baris 2 (Teks Tebal Hitam)" />
          <input
            type="text"
            value={hero.headlineActionPrefix}
            onChange={(e) =>
              onChange({ ...hero, headlineActionPrefix: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Baris 2 (Sorotan Hijau Merk)" />
          <input
            type="text"
            value={hero.headlineActionHighlight}
            onChange={(e) =>
              onChange({ ...hero, headlineActionHighlight: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <FieldLabel
          label="Keterangan Utama (2 Baris)"
          hint="Disarankan maks. 180 karakter"
        />
        <textarea
          rows={3}
          value={hero.subtitle}
          onChange={(e) => onChange({ ...hero, subtitle: e.target.value })}
          className={textareaClass}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="space-y-4">
          <div>
            <FieldLabel label="Teks Tombol CTA Utama" />
            <input
              type="text"
              value={hero.ctaLabel}
              onChange={(e) => onChange({ ...hero, ctaLabel: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel
              label="Path / URL Foto Hero Utama"
              hint="PNG transparan disarankan"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={hero.heroImage}
                onChange={(e) =>
                  onChange({ ...hero, heroImage: e.target.value })
                }
                className={inputClass}
              />
              <FileUploadButton
                accept="image/png,image/jpeg,image/webp"
                label="Upload"
                onUploaded={(url) => onChange({ ...hero, heroImage: url })}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl studio-canvas-bg border border-zinc-200/80 p-4 flex flex-col items-center">
          <div className="relative w-full h-40">
            {hero.heroImage ? (
              <Image
                src={hero.heroImage}
                alt="Preview Hero"
                fill
                unoptimized={hero.heroImage.startsWith("/uploads/")}
                className="object-contain object-bottom"
              />
            ) : null}
          </div>
          <span className="font-mono text-[10px] text-zinc-400 mt-2">
            Preview Visual Hero
          </span>
        </div>
      </div>
    </SectionCard>
  );
}
