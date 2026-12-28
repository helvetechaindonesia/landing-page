"use client";

import { useState } from "react";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";
import type { OfficeModuleProps } from "@/features/office/shared/types";

export default function AboutIdentityEditor({
  cms,
  saving,
  onSave,
}: OfficeModuleProps) {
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
