"use client";

import Image from "next/image";
import { Plus, Trash2, X } from "lucide-react";
import type { StrategicPartner } from "@/domain/types";
import {
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
} from "@/features/office/shared/OfficeUI";

interface PartnersCarouselEditorProps {
  partners: StrategicPartner[];
  saving: boolean;
  onAddPartner: () => void;
  onUpdatePartner: (idx: number, patch: Partial<StrategicPartner>) => void;
  onDeletePartner: (idx: number) => void;
  onSave: () => void;
}

export default function PartnersCarouselEditor({
  partners,
  saving,
  onAddPartner,
  onUpdatePartner,
  onDeletePartner,
  onSave,
}: PartnersCarouselEditorProps) {
  return (
    <SectionCard
      title="Daftar Mitra & Kolaborator (Circle Carousel)"
      description="Tampil pada carousel lingkaran dengan efek kedalaman di halaman Partnership. Unggah logo/gambar mitra atau biarkan kosong untuk menampilkan inisial."
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddPartner}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-zinc-300 hover:border-emerald-600 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Mitra</span>
          </button>
          <SaveButton onClick={onSave} saving={saving} />
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((partner, idx) => (
          <div
            key={`${partner.code}-${idx}`}
            className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 space-y-3"
          >
            <div className="flex items-start gap-3">
              <div className="relative w-12 h-12 rounded-full bg-white border-2 border-emerald-600 text-emerald-700 font-black flex items-center justify-center shrink-0 overflow-hidden">
                {partner.logoUrl ? (
                  <Image
                    src={partner.logoUrl}
                    alt={partner.name || "Logo Mitra"}
                    fill
                    unoptimized={partner.logoUrl.startsWith("/uploads/")}
                    sizes="48px"
                    className="object-contain p-1.5"
                  />
                ) : (
                  <span>{partner.name.charAt(0) || "?"}</span>
                )}
              </div>

              <div className="flex-1 space-y-2 min-w-0">
                <input
                  type="text"
                  value={partner.name}
                  onChange={(e) =>
                    onUpdatePartner(idx, { name: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Nama Mitra"
                />
                <input
                  type="text"
                  value={partner.sector}
                  onChange={(e) =>
                    onUpdatePartner(idx, { sector: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Sektor Industri"
                />
              </div>

              {partners.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeletePartner(idx)}
                  aria-label="Hapus mitra"
                  className="p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-zinc-200/70 flex flex-wrap items-center justify-between gap-2">
              <FileUploadButton
                accept="image/png,image/jpeg,image/webp"
                label={partner.logoUrl ? "Ganti Logo" : "Unggah Logo"}
                onUploaded={(url) => onUpdatePartner(idx, { logoUrl: url })}
              />
              {partner.logoUrl && (
                <button
                  type="button"
                  onClick={() => onUpdatePartner(idx, { logoUrl: "" })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-zinc-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Hapus Logo</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
