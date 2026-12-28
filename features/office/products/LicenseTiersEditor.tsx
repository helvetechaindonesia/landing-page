"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { LicenseTier } from "@/domain/types";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface LicenseTiersEditorProps {
  tiers: LicenseTier[];
  saving: boolean;
  onChangeTiers: React.Dispatch<React.SetStateAction<LicenseTier[]>>;
  onSave: () => void;
}

export default function LicenseTiersEditor({
  tiers,
  saving,
  onChangeTiers,
  onSave,
}: LicenseTiersEditorProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>(
    tiers[0]?.id || ""
  );
  const activeTier = tiers.find((t) => t.id === selectedTierId) || tiers[0];

  const updateTier = (id: string, patch: Partial<LicenseTier>) => {
    onChangeTiers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  };

  const updateTierHighlight = (tierId: string, idx: number, value: string) => {
    onChangeTiers((prev) =>
      prev.map((t) =>
        t.id === tierId
          ? {
              ...t,
              highlights: t.highlights.map((h, i) => (i === idx ? value : h)),
            }
          : t
      )
    );
  };

  const addTierHighlight = (tierId: string) => {
    onChangeTiers((prev) =>
      prev.map((t) =>
        t.id === tierId ? { ...t, highlights: [...t.highlights, ""] } : t
      )
    );
  };

  const removeTierHighlight = (tierId: string, idx: number) => {
    onChangeTiers((prev) =>
      prev.map((t) =>
        t.id === tierId
          ? { ...t, highlights: t.highlights.filter((_, i) => i !== idx) }
          : t
      )
    );
  };

  return (
    <SectionCard
      title="Skema Produk & Lisensi"
      description="Pilih satu skema lisensi di bawah untuk mengubah detail dan poin keunggulannya dengan lega."
      action={<SaveButton onClick={onSave} saving={saving} />}
    >
      <div className="flex flex-wrap gap-2">
        {tiers.map((tier) => {
          const active = tier.id === activeTier?.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTierId(tier.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-zinc-900 text-white"
                  : "bg-[#F4F4F2] text-zinc-700 hover:bg-zinc-200/70"
              }`}
            >
              <span>{tier.licenseName}</span>
              <span
                className={`font-mono text-[10px] ${
                  active ? "text-emerald-400" : "text-zinc-400"
                }`}
              >
                · {tier.productType}
              </span>
            </button>
          );
        })}
      </div>

      {activeTier && (
        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <FieldLabel label="Nama Lisensi" />
              <input
                type="text"
                value={activeTier.licenseName}
                onChange={(e) =>
                  updateTier(activeTier.id, { licenseName: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label="Jenis Produk" />
              <input
                type="text"
                value={activeTier.productType}
                onChange={(e) =>
                  updateTier(activeTier.id, { productType: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label="Tagline Singkat" />
              <input
                type="text"
                value={activeTier.tagline}
                onChange={(e) =>
                  updateTier(activeTier.id, { tagline: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <FieldLabel label="Deskripsi Skema" />
            <textarea
              rows={3}
              value={activeTier.description}
              onChange={(e) =>
                updateTier(activeTier.id, { description: e.target.value })
              }
              className={textareaClass}
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel label="Poin Keunggulan" />
              <button
                type="button"
                onClick={() => addTierHighlight(activeTier.id)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Poin</span>
              </button>
            </div>

            <div className="space-y-2">
              {activeTier.highlights.map((item, idx) => (
                <div
                  key={`${activeTier.id}-hl-${idx}`}
                  className="flex items-center gap-2"
                >
                  <span className="font-mono text-[11px] text-zinc-400 w-5 text-right shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      updateTierHighlight(activeTier.id, idx, e.target.value)
                    }
                    placeholder="Tulis poin keunggulan..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => removeTierHighlight(activeTier.id, idx)}
                    aria-label="Hapus poin"
                    className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
