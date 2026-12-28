"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { PartnershipPrinciple } from "@/domain/types";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface PrinciplesListEditorProps {
  principles: PartnershipPrinciple[];
  saving: boolean;
  onChangePrinciples: React.Dispatch<
    React.SetStateAction<PartnershipPrinciple[]>
  >;
  onSave: (closeEditor?: boolean) => void;
}

export default function PrinciplesListEditor({
  principles,
  saving,
  onChangePrinciples,
  onSave,
}: PrinciplesListEditorProps) {
  const [editingIdx, setEditingIdx] = useState<number | null>(0);

  const updatePrinciple = (
    idx: number,
    patch: Partial<PartnershipPrinciple>
  ) => {
    onChangePrinciples((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, ...patch } : p))
    );
  };

  const updateNote = (pIdx: number, noteIdx: number, value: string) => {
    onChangePrinciples((prev) =>
      prev.map((p, i) =>
        i === pIdx
          ? {
              ...p,
              notes: (p.notes || []).map((n, j) => (j === noteIdx ? value : n)),
            }
          : p
      )
    );
  };

  const addNote = (pIdx: number) => {
    onChangePrinciples((prev) =>
      prev.map((p, i) =>
        i === pIdx ? { ...p, notes: [...(p.notes || []), ""] } : p
      )
    );
  };

  const removeNote = (pIdx: number, noteIdx: number) => {
    onChangePrinciples((prev) =>
      prev.map((p, i) =>
        i === pIdx
          ? { ...p, notes: (p.notes || []).filter((_, j) => j !== noteIdx) }
          : p
      )
    );
  };

  const addPrinciple = () => {
    const nextIdx = principles.length;
    onChangePrinciples((prev) => [
      ...prev,
      {
        index: String(prev.length + 1).padStart(2, "0"),
        title: "Prinsip Kebijakan Baru",
        icon: "check",
        content: "Penjelasan prinsip kerja dan etika baru.",
        notes: [],
      },
    ]);
    setEditingIdx(nextIdx);
  };

  const deletePrinciple = (idx: number) => {
    if (principles.length <= 1) return;
    onChangePrinciples((prev) => prev.filter((_, i) => i !== idx));
    if (editingIdx === idx) setEditingIdx(null);
    else if (editingIdx !== null && editingIdx > idx) {
      setEditingIdx(editingIdx - 1);
    }
  };

  return (
    <SectionCard
      title="Kartu Prinsip & Kebijakan Kemitraan"
      description="Klik Edit pada salah satu prinsip untuk mengatur judul, ringkasan, dan catatan pembeda per lisensi secara lega."
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addPrinciple}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Prinsip</span>
          </button>
          <SaveButton onClick={() => onSave(false)} saving={saving} />
        </div>
      }
    >
      <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
        {principles.map((p, idx) => {
          const isEditing = editingIdx === idx;
          const noteCount = (p.notes || []).filter((n) => n.trim()).length;

          return (
            <div key={`${p.index}-${idx}`}>
              <div
                className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  isEditing ? "bg-[#F7F7F5]" : "hover:bg-[#FAFAF8]"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span className="font-mono text-xs font-semibold text-zinc-400 pt-0.5 w-6 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-zinc-900">
                        {p.title}
                      </p>
                      {noteCount > 0 && (
                        <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800">
                          {noteCount} catatan lisensi
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                      {p.content}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingIdx(isEditing ? null : idx)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      isEditing
                        ? "bg-zinc-900 text-white"
                        : "bg-[#F4F4F2] hover:bg-zinc-200/80 text-zinc-800"
                    }`}
                  >
                    {isEditing ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Tutup</span>
                      </>
                    ) : (
                      <>
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </>
                    )}
                  </button>

                  {principles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deletePrinciple(idx)}
                      aria-label="Hapus kebijakan"
                      className="p-1.5 rounded-full text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                  <div>
                    <FieldLabel label="Judul Prinsip & Kebijakan" />
                    <input
                      type="text"
                      value={p.title}
                      onChange={(e) =>
                        updatePrinciple(idx, { title: e.target.value })
                      }
                      className={`${inputClass} font-semibold`}
                      placeholder="Judul Kebijakan"
                    />
                  </div>

                  <div>
                    <FieldLabel label="Ringkasan Utama" />
                    <textarea
                      rows={3}
                      value={p.content}
                      onChange={(e) =>
                        updatePrinciple(idx, { content: e.target.value })
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel
                        label="Catatan Pembeda Jenis Produk / Lisensi"
                        hint="Opsional"
                      />
                      <button
                        type="button"
                        onClick={() => addNote(idx)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 hover:text-emerald-700 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Catatan</span>
                      </button>
                    </div>

                    {(p.notes || []).length === 0 ? (
                      <p className="text-xs text-zinc-400 italic">
                        Belum ada catatan pembeda per jenis lisensi. Klik
                        &ldquo;Tambah Catatan&rdquo; jika diperlukan.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {(p.notes || []).map((note, noteIdx) => (
                          <div
                            key={`${p.index}-note-${noteIdx}`}
                            className="flex items-center gap-2"
                          >
                            <span className="font-mono text-[11px] text-zinc-400 w-5 text-right shrink-0">
                              {String(noteIdx + 1).padStart(2, "0")}
                            </span>
                            <input
                              type="text"
                              value={note}
                              onChange={(e) =>
                                updateNote(idx, noteIdx, e.target.value)
                              }
                              placeholder="Contoh: Ordo (SaaS Murni — Anise & Clove): ..."
                              className={inputClass}
                            />
                            <button
                              type="button"
                              onClick={() => removeNote(idx, noteIdx)}
                              aria-label="Hapus catatan"
                              className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end pt-2 border-t border-zinc-200/70">
                    <SaveButton
                      onClick={() => {
                        onSave(true);
                        setEditingIdx(null);
                      }}
                      saving={saving}
                      label="Simpan & Tutup"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
