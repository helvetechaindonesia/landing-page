"use client";

import { useState } from "react";
import Image from "next/image";
import type { SiteCMSData } from "@/lib/cms-types";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/components/office/OfficeUI";

interface HeroModuleProps {
  cms: SiteCMSData;
  saving: boolean;
  onSave: (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => void;
}

export function HeroCMSModule({ cms, saving, onSave }: HeroModuleProps) {
  const [hero, setHero] = useState(cms.hero);
  const [brand, setBrand] = useState(cms.brand);
  const [templateTab, setTemplateTab] = useState<"consult" | "complaint">(
    "consult"
  );

  const handleSave = () => {
    onSave(
      { hero, brand },
      {
        module: "Beranda (Hero)",
        summary: "Memperbarui headline, visual hero, dan saluran kontak",
      }
    );
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Konten Hero Halaman Utama"
        description="Perubahan langsung tampil di halaman utama (one-page desktop & mobile)."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        {/* Mini Live Typography Preview */}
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
                setHero({ ...hero, headlineSetupPrefix: e.target.value })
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
                setHero({ ...hero, headlineSetupHighlight: e.target.value })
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
                setHero({ ...hero, headlineActionPrefix: e.target.value })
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
                setHero({ ...hero, headlineActionHighlight: e.target.value })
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
            onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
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
                onChange={(e) => setHero({ ...hero, ctaLabel: e.target.value })}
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
                    setHero({ ...hero, heroImage: e.target.value })
                  }
                  className={inputClass}
                />
                <FileUploadButton
                  accept="image/png,image/jpeg,image/webp"
                  label="Upload"
                  onUploaded={(url) => setHero({ ...hero, heroImage: url })}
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

      <SectionCard
        title="Saluran Kontak & Template Pesan Otomatis"
        description="Dipakai pada tombol Konsultasi, Jadilah Partner, dan Layanan Aduan."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
          <div>
            <FieldLabel
              label="Nomor WhatsApp Resmi"
              hint="Format 08... atau 628..."
            />
            <input
              type="text"
              value={brand.waNumber}
              onChange={(e) => setBrand({ ...brand, waNumber: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Alamat Email Resmi" />
            <input
              type="email"
              value={brand.emailAddress}
              onChange={(e) =>
                setBrand({ ...brand, emailAddress: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        {/* Clean Tabbed Template Switcher (Konsultasi vs Aduan) */}
        <div className="pt-4 border-t border-zinc-100 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-full bg-[#F4F4F2] border border-zinc-200/90">
              <button
                type="button"
                onClick={() => setTemplateTab("consult")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  templateTab === "consult"
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Template Konsultasi &amp; Partner
              </button>
              <button
                type="button"
                onClick={() => setTemplateTab("complaint")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  templateTab === "complaint"
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Template Aduan Kebijakan
              </button>
            </div>
            <span className="text-xs text-zinc-500">
              {templateTab === "consult"
                ? "Otomatis terisi saat pengunjung menekan tombol Konsultasi atau Jadilah Partner."
                : "Otomatis terisi saat pengunjung menekan tombol Ajukan Aduan di halaman Kebijakan."}
            </span>
          </div>

          {templateTab === "consult" ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
                <h4 className="text-xs font-bold text-zinc-900">
                  Pesan WhatsApp — Konsultasi
                </h4>
                <textarea
                  rows={8}
                  value={brand.waConsultTemplate}
                  onChange={(e) =>
                    setBrand({ ...brand, waConsultTemplate: e.target.value })
                  }
                  className={textareaClass}
                />
              </div>

              <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
                <h4 className="text-xs font-bold text-zinc-900">
                  Pesan Email (Gmail) — Konsultasi
                </h4>
                <div>
                  <FieldLabel label="Subjek Email" />
                  <input
                    type="text"
                    value={brand.emailConsultSubject}
                    onChange={(e) =>
                      setBrand({
                        ...brand,
                        emailConsultSubject: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel label="Isi Email" />
                  <textarea
                    rows={5}
                    value={brand.emailConsultBody}
                    onChange={(e) =>
                      setBrand({ ...brand, emailConsultBody: e.target.value })
                    }
                    className={textareaClass}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
                <h4 className="text-xs font-bold text-zinc-900">
                  Pesan WhatsApp — Aduan Kebijakan
                </h4>
                <textarea
                  rows={8}
                  value={brand.waComplaintTemplate}
                  onChange={(e) =>
                    setBrand({ ...brand, waComplaintTemplate: e.target.value })
                  }
                  className={textareaClass}
                />
              </div>

              <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
                <h4 className="text-xs font-bold text-zinc-900">
                  Pesan Email (Gmail) — Aduan Kebijakan
                </h4>
                <div>
                  <FieldLabel label="Subjek Email" />
                  <input
                    type="text"
                    value={brand.emailComplaintSubject}
                    onChange={(e) =>
                      setBrand({
                        ...brand,
                        emailComplaintSubject: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel label="Isi Email" />
                  <textarea
                    rows={5}
                    value={brand.emailComplaintBody}
                    onChange={(e) =>
                      setBrand({
                        ...brand,
                        emailComplaintBody: e.target.value,
                      })
                    }
                    className={textareaClass}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}

export function AboutAndIdentityModule({
  cms,
  saving,
  onSave,
}: HeroModuleProps) {
  const [brand, setBrand] = useState(cms.brand);
  const [about, setAbout] = useState(cms.about);

  const handleSave = () => {
    onSave(
      { brand, about },
      {
        module: "About & Identitas",
        summary: "Memperbarui identitas merek, profil perusahaan, dan visi misi",
      }
    );
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Identitas Merek & Badan Hukum"
        description="Mengatur logo wordmark, nama resmi badan hukum, DNA, dan slogan."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          <div className="rounded-xl bg-[#F4F4F2] border border-zinc-200/80 flex items-center justify-center p-3">
            <span className="text-2xl font-bold tracking-tighter text-zinc-900">
              {brand.wordmarkPrefix}
              <span className="text-emerald-600">{brand.wordmarkAccent}</span>.
            </span>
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
