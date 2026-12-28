"use client";

import { useState } from "react";
import type { BrandIdentityCMS } from "@/domain/types";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface ContactTemplatesEditorProps {
  brand: BrandIdentityCMS;
  saving: boolean;
  onChange: (next: BrandIdentityCMS) => void;
  onSave: () => void;
}

export default function ContactTemplatesEditor({
  brand,
  saving,
  onChange,
  onSave,
}: ContactTemplatesEditorProps) {
  const [templateTab, setTemplateTab] = useState<"consult" | "complaint">(
    "consult"
  );

  return (
    <SectionCard
      title="Saluran Kontak & Template Pesan Otomatis"
      description="Dipakai pada tombol Konsultasi, Jadilah Partner, dan Layanan Aduan."
      action={<SaveButton onClick={onSave} saving={saving} />}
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
            onChange={(e) => onChange({ ...brand, waNumber: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Alamat Email Resmi" />
          <input
            type="email"
            value={brand.emailAddress}
            onChange={(e) =>
              onChange({ ...brand, emailAddress: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>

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
                  onChange({ ...brand, waConsultTemplate: e.target.value })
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
                    onChange({ ...brand, emailConsultSubject: e.target.value })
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
                    onChange({ ...brand, emailConsultBody: e.target.value })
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
                  onChange({ ...brand, waComplaintTemplate: e.target.value })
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
                    onChange({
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
                    onChange({ ...brand, emailComplaintBody: e.target.value })
                  }
                  className={textareaClass}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
