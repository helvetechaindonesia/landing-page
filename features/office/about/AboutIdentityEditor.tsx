"use client";

import { useRef, useState } from "react";
import { AlertCircle, Check, Palette, Trash2, Upload } from "lucide-react";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";
import type { OfficeModuleProps } from "@/features/office/shared/types";
import BrandLogo from "@/features/shared/BrandLogo";
import {
  BRAND_LOGO_COLOR_PRESETS,
  DEFAULT_BRAND_LOGO_COLOR,
  normalizeLogoHexColor,
  validateAndProcessBrandSvg,
} from "@/services/brand-logo.service";

export default function AboutIdentityEditor({
  cms,
  saving,
  onSave,
}: OfficeModuleProps) {
  const [brand, setBrand] = useState({
    ...cms.brand,
    logoSvg: cms.brand.logoSvg || "",
    logoColor: normalizeLogoHexColor(cms.brand.logoColor),
  });
  const [about, setAbout] = useState(cms.about);
  const [hexInput, setHexInput] = useState(
    normalizeLogoHexColor(cms.brand.logoColor)
  );
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoSuccess, setLogoSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeColor = normalizeLogoHexColor(brand.logoColor);
  const hasLogoSvg = Boolean(brand.logoSvg?.trim());

  const handleSelectColor = (hex: string) => {
    const normalized = normalizeLogoHexColor(hex);
    setBrand((prev) => ({ ...prev, logoColor: normalized }));
    setHexInput(normalized);
  };

  const handleHexTextChange = (raw: string) => {
    const cleaned = raw.startsWith("#") ? raw : `#${raw}`;
    setHexInput(cleaned.toUpperCase());
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cleaned)) {
      setBrand((prev) => ({
        ...prev,
        logoColor: normalizeLogoHexColor(cleaned),
      }));
    }
  };

  const handleSvgFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLogoError(null);
    setLogoSuccess(null);

    try {
      const text = await file.text();
      const result = validateAndProcessBrandSvg(text, {
        name: file.name,
        type: file.type,
        size: file.size,
      });

      if (!result.ok || !result.svg) {
        setLogoError(result.error || "File SVG tidak valid.");
        return;
      }

      setBrand((prev) => ({ ...prev, logoSvg: result.svg! }));
      setLogoSuccess(
        `Logo "${file.name}" terverifikasi (SVG transparan & siap recolor). Klik Simpan untuk menerbitkan.`
      );
    } catch {
      setLogoError("Gagal membaca file SVG. Coba unggah ulang.");
    }
  };

  const handleRemoveLogo = () => {
    setBrand((prev) => ({ ...prev, logoSvg: "" }));
    setLogoError(null);
    setLogoSuccess("Logo micro dihapus. Klik Simpan untuk menerapkan.");
  };

  const handleSave = () => {
    onSave(
      {
        brand: {
          ...brand,
          logoColor: normalizeLogoHexColor(brand.logoColor),
        },
        about,
      },
      {
        module: "About & Identitas",
        summary:
          "Memperbarui logo micro SVG, warna merek, identitas badan hukum, dan profil perusahaan",
      }
    );
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Identitas Merek, Logo SVG & Badan Hukum"
        description="Mengatur logo micro Helvetecha (wajib SVG transparan dengan warna dinamis), wordmark makro, nama badan hukum, DNA, dan slogan."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        {/* Logo Micro Helvetecha (Wajib SVG Transparan + Color Recolor) */}
        <div className="rounded-[1.5rem] bg-[#F7F7F5] border border-zinc-200/90 p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-zinc-900">
                  Logo Micro Helvetecha
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                  WAJIB SVG TRANSPARAN
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Tampil sebagai ikon tunggal di tampilan Mobile, dan tampil di
                samping kiri wordmark makro pada tampilan Desktop. Warna asli
                SVG otomatis diubah mengikuti pilihan warna di bawah.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg,image/svg+xml"
                onChange={handleSvgFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{hasLogoSvg ? "Ganti SVG" : "Unggah SVG"}</span>
              </button>
              {hasLogoSvg && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  aria-label="Hapus logo SVG"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:bg-rose-50 text-zinc-600 hover:text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          </div>

          {logoError && (
            <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{logoError}</span>
            </div>
          )}

          {logoSuccess && (
            <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{logoSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Color Selector (Brand Presets + Custom Picker) */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-zinc-200/80 p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-600">
                    Warna Tampil Logo (Recolor Otomatis)
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-zinc-500">
                  {activeColor}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {BRAND_LOGO_COLOR_PRESETS.map((preset) => {
                  const isSelected = activeColor === preset.hex.toUpperCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectColor(preset.hex)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-zinc-900 border-zinc-900 text-white shadow-xs"
                          : "bg-[#F7F7F5] border-zinc-200/90 text-zinc-700 hover:border-zinc-400"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: preset.hex }}
                      >
                        {isSelected && (
                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                        )}
                      </span>
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-100">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F7F7F5] border border-zinc-200 text-xs font-semibold text-zinc-700 cursor-pointer hover:border-emerald-600 transition-colors">
                  <input
                    type="color"
                    value={activeColor}
                    onChange={(e) => handleSelectColor(e.target.value)}
                    aria-label="Pilih warna kustom logo"
                    className="w-6 h-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                  <span>Warna Kustom</span>
                </label>

                <input
                  type="text"
                  value={hexInput}
                  onChange={(e) => handleHexTextChange(e.target.value)}
                  onBlur={() => setHexInput(activeColor)}
                  maxLength={7}
                  placeholder={DEFAULT_BRAND_LOGO_COLOR}
                  aria-label="Kode warna hex logo"
                  className="w-28 px-3 py-2 rounded-xl bg-[#F7F7F5] border border-zinc-200 font-mono text-xs font-semibold text-zinc-900 focus:outline-none focus:border-emerald-600"
                />

                <span className="text-[11px] text-zinc-400">
                  Berlaku untuk warna SVG apa pun yang diunggah.
                </span>
              </div>
            </div>

            {/* Live Dual Preview: Mobile Micro & Desktop Micro + Makro */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 flex flex-col items-center justify-between gap-3">
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                  Mobile · Micro
                </span>
                <div className="flex-1 flex items-center justify-center py-2">
                  {hasLogoSvg ? (
                    <BrandLogo brand={brand} size="lg" mode="micro" />
                  ) : (
                    <span className="text-[11px] text-zinc-400 text-center">
                      Belum ada SVG
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-zinc-400">
                  Header HP
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-zinc-200/80 p-4 flex flex-col items-center justify-between gap-3">
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                  Desktop · Micro + Makro
                </span>
                <div className="flex-1 flex items-center justify-center py-2">
                  <BrandLogo brand={brand} size="md" mode="both" />
                </div>
                <span className="text-[10px] text-zinc-400">
                  Header Desktop
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Wordmark Awal (Hitam)" />
            <input
              type="text"
              value={brand.wordmarkPrefix}
              onChange={(e) =>
                setBrand({ ...brand, wordmarkPrefix: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Wordmark Aksen (Hijau Merk)" />
            <input
              type="text"
              value={brand.wordmarkAccent}
              onChange={(e) =>
                setBrand({ ...brand, wordmarkAccent: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Nama Resmi Badan Hukum" />
            <input
              type="text"
              value={brand.legalName}
              onChange={(e) =>
                setBrand({ ...brand, legalName: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="DNA / Tagline Internal" />
            <input
              type="text"
              value={brand.dnaTitle}
              onChange={(e) => setBrand({ ...brand, dnaTitle: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Slogan Penutup" />
            <input
              type="text"
              value={brand.slogan}
              onChange={(e) => setBrand({ ...brand, slogan: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Lokasi / Basis Operasional" />
            <input
              type="text"
              value={brand.officeLocation}
              onChange={(e) =>
                setBrand({ ...brand, officeLocation: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Halaman About Us (Klik Logo Helvetecha)"
        description="Tampil saat pengunjung mengklik logo helvetecha. di halaman utama atau /about."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Label Atas (Eyebrow)" />
            <input
              type="text"
              value={about.eyebrow}
              onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Sub-Headline Posisi" />
            <input
              type="text"
              value={about.headlineSub}
              onChange={(e) =>
                setAbout({ ...about, headlineSub: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Headline Utama" />
            <input
              type="text"
              value={about.headlineMain}
              onChange={(e) =>
                setAbout({ ...about, headlineMain: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kata Aksen Hijau" />
            <input
              type="text"
              value={about.headlineAccent}
              onChange={(e) =>
                setAbout({ ...about, headlineAccent: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <FieldLabel label="Paragraf Pengantar Profil" />
          <textarea
            rows={3}
            value={about.intro}
            onChange={(e) => setAbout({ ...about, intro: e.target.value })}
            className={textareaClass}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Filosofi Kerja (Paragraf 1)" />
            <textarea
              rows={4}
              value={about.philosophy}
              onChange={(e) =>
                setAbout({ ...about, philosophy: e.target.value })
              }
              className={textareaClass}
            />
          </div>
          <div>
            <FieldLabel label="Filosofi Kerja (Paragraf 2)" />
            <textarea
              rows={4}
              value={about.philosophyExtra}
              onChange={(e) =>
                setAbout({ ...about, philosophyExtra: e.target.value })
              }
              className={textareaClass}
            />
          </div>
        </div>

        <div>
          <FieldLabel label="Visi & Misi Perusahaan" />
          <textarea
            rows={3}
            value={about.vision}
            onChange={(e) => setAbout({ ...about, vision: e.target.value })}
            className={textareaClass}
          />
        </div>
      </SectionCard>
    </div>
  );
}
