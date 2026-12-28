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

interface ScenariosSectionEditorProps {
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

export default function ScenariosSectionEditor({
  landing,
  onUpdateLanding,
}: ScenariosSectionEditorProps) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  const addScenario = () => {
    const nextIdx = landing.scenarios.length;
    onUpdateLanding({
      scenarios: [
        ...landing.scenarios,
        {
          sector: "Sektor Industri",
          title: "Judul Skenario Penerapan",
          outcome: "Dampak operasional yang diperoleh klien dari sistem ini.",
        },
      ],
    });
    setEditingIdx(nextIdx);
  };

  const updateScenario = (
    idx: number,
    patch: Partial<ProductLandingCMS["scenarios"][number]>
  ) => {
    onUpdateLanding({
      scenarios: landing.scenarios.map((s, i) =>
        i === idx ? { ...s, ...patch } : s
      ),
    });
  };

  const removeScenario = (idx: number) => {
    if (landing.scenarios.length <= 1) return;
    onUpdateLanding({
      scenarios: landing.scenarios.filter((_, i) => i !== idx),
    });
    if (editingIdx === idx) setEditingIdx(null);
  };

  return (
    <>
      <div>
        <FieldLabel label="Judul Utama Bagian Skenario" />
        <input
          type="text"
          value={landing.scenariosTitle}
          onChange={(e) => onUpdateLanding({ scenariosTitle: e.target.value })}
          className={inputClass}
        />
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-zinc-600">
            Daftar Skenario Penerapan ({landing.scenarios.length})
          </p>
          <button
            type="button"
            onClick={addScenario}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Skenario</span>
          </button>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
          {landing.scenarios.map((sc, idx) => {
            const isEditing = editingIdx === idx;
            return (
              <div key={`sc-${idx}`}>
                <div
                  className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isEditing ? "bg-[#F7F7F5]" : "hover:bg-[#FAFAF8]"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="font-mono text-xs font-semibold text-zinc-400 pt-0.5 w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                        {sc.sector}
                      </span>
                      <p className="text-sm font-bold text-zinc-900">
                        {sc.title}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                        {sc.outcome}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pl-9 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onUpdateLanding({
                          scenarios: moveItem(landing.scenarios, idx, idx - 1),
                        })
                      }
                      aria-label="Pindah ke atas"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === landing.scenarios.length - 1}
                      onClick={() =>
                        onUpdateLanding({
                          scenarios: moveItem(landing.scenarios, idx, idx + 1),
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
                    {landing.scenarios.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeScenario(idx)}
                        aria-label="Hapus skenario"
                        className="p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel label="Sektor / Segmen Usaha" />
                        <input
                          type="text"
                          value={sc.sector}
                          onChange={(e) =>
                            updateScenario(idx, { sector: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <FieldLabel label="Judul Skenario" />
                        <input
                          type="text"
                          value={sc.title}
                          onChange={(e) =>
                            updateScenario(idx, { title: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel label="Hasil / Dampak Operasional" />
                      <textarea
                        rows={3}
                        value={sc.outcome}
                        onChange={(e) =>
                          updateScenario(idx, { outcome: e.target.value })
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
