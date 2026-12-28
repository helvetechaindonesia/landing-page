"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { ProductLandingCMS } from "@/domain/types";
import {
  FieldLabel,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface CapabilitiesSectionEditorProps {
  landing: ProductLandingCMS;
  onUpdateLanding: (patch: Partial<ProductLandingCMS>) => void;
}

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}

export default function CapabilitiesSectionEditor({
  landing,
  onUpdateLanding,
}: CapabilitiesSectionEditorProps) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  const addCapability = () => {
    const nextIdx = landing.capabilities.length;
    onUpdateLanding({
      capabilities: [
        ...landing.capabilities,
        {
          code: String(nextIdx + 1).padStart(2, "0"),
          title: "Kapabilitas Baru",
          desc: "Penjelasan ringkas mengenai modul atau keunggulan ini.",
        },
      ],
    });
    setEditingIdx(nextIdx);
  };

  const updateCapability = (
    idx: number,
    patch: Partial<ProductLandingCMS["capabilities"][number]>
  ) => {
    onUpdateLanding({
      capabilities: landing.capabilities.map((c, i) =>
        i === idx ? { ...c, ...patch } : c
      ),
    });
  };

  const removeCapability = (idx: number) => {
    if (landing.capabilities.length <= 1) return;
    onUpdateLanding({
      capabilities: landing.capabilities.filter((_, i) => i !== idx),
    });
    if (editingIdx === idx) setEditingIdx(null);
  };

  return (
    <>
      <div>
        <FieldLabel label="Judul Utama Bagian Kapabilitas" />
        <input
          type="text"
          value={landing.capabilitiesTitle}
          onChange={(e) =>
            onUpdateLanding({ capabilitiesTitle: e.target.value })
          }
          className={inputClass}
        />
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-zinc-600">
            Daftar Kapabilitas ({landing.capabilities.length})
          </p>
          <button
            type="button"
            onClick={addCapability}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Kapabilitas</span>
          </button>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
          {landing.capabilities.map((cap, idx) => {
            const isEditing = editingIdx === idx;
            return (
              <div key={`cap-${idx}`}>
                <div
                  className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isEditing ? "bg-[#F7F7F5]" : "hover:bg-[#FAFAF8]"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="font-mono text-xs font-bold text-emerald-700 pt-0.5 w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-zinc-900">
                        {cap.title}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                        {cap.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pl-9 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onUpdateLanding({
                          capabilities: moveItem(
                            landing.capabilities,
                            idx,
                            idx - 1
                          ),
                        })
                      }
                      aria-label="Pindah ke atas"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === landing.capabilities.length - 1}
                      onClick={() =>
                        onUpdateLanding({
                          capabilities: moveItem(
                            landing.capabilities,
                            idx,
                            idx + 1
                          ),
                        })
                      }
                      aria-label="Pindah ke bawah"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingIdx(isEditing ? null : idx)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        isEditing
                          ? "bg-zinc-900 text-white"
                          : "bg-[#F4F4F2] hover:bg-zinc-200/80 text-zinc-800"
                      }`}
                    >
                      {isEditing ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Selesai</span>
                        </>
                      ) : (
                        <>
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </>
                      )}
                    </button>
                    {landing.capabilities.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCapability(idx)}
                        aria-label="Hapus kapabilitas"
                        className="p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                    <div>
                      <FieldLabel label="Judul Kapabilitas / Modul" />
                      <input
                        type="text"
                        value={cap.title}
                        onChange={(e) =>
                          updateCapability(idx, { title: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Penjelasan Modul" />
                      <textarea
                        rows={3}
                        value={cap.desc}
                        onChange={(e) =>
                          updateCapability(idx, { desc: e.target.value })
                        }
                        className={textareaClass}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
