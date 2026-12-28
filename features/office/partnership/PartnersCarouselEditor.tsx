"use client";

import { Plus, Trash2 } from "lucide-react";
import type { StrategicPartner } from "@/domain/types";
import {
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
      description="Tampil pada carousel lingkaran dengan efek kedalaman di halaman Partnership."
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
            className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 flex items-start gap-3"
          >
            <div className="w-11 h-11 rounded-full bg-white border-2 border-emerald-600 text-emerald-700 font-black flex items-center justify-center shrink-0">
              {partner.name.charAt(0) || "?"}
            </div>
            <div className="flex-1 space-y-2">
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
                className="p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
