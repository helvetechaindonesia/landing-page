"use client";

import { useState } from "react";
import { Download, Pencil, Plus, Trash2, X } from "lucide-react";
import type { CaseStudy } from "@/domain/types";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";
import { DOCUMENT_FILE_ACCEPT } from "./DocumentComposerForm";

interface GenesisArchiveEditorProps {
  genesis: CaseStudy[];
  saving: boolean;
  onChangeGenesis: React.Dispatch<React.SetStateAction<CaseStudy[]>>;
  onDeleteGenesis: (idx: number) => void;
  onOpenComposer: () => void;
  onSaveAll: (closeEditors?: boolean) => void;
}

export default function GenesisArchiveEditor({
  genesis,
  saving,
  onChangeGenesis,
  onDeleteGenesis,
  onOpenComposer,
  onSaveAll,
}: GenesisArchiveEditorProps) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  const updateGenesis = (idx: number, patch: Partial<CaseStudy>) => {
    onChangeGenesis((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  return (
    <SectionCard
      title="Daftar Rekam Jejak Karya & Mitra Pilot (Genesis)"
      description="Daftar studi kasus & deklarasi pilot RnD dengan bentuk editor yang seragam."
      action={
        <button
          type="button"
          onClick={onOpenComposer}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Karya</span>
        </button>
      }
    >
      <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
        {genesis.map((item, idx) => {
          const isEditing = editingIdx === idx;
          const downloadHref =
            item.fileUrl ||
            `/api/documents/download?type=genesis&id=${encodeURIComponent(item.index)}`;

          return (
            <div key={`${item.index}-${idx}`}>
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
                    <p className="text-sm font-bold text-zinc-900 truncate">
                      {item.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[11px] text-zinc-500">
                      <span className="font-semibold text-emerald-700">
                        {item.badge}
                      </span>
                      <span>·</span>
                      <span>{item.productLine}</span>
                      <span>·</span>
                      <span>{item.category}</span>
                      <span>·</span>
                      <span
                        className={
                          item.fileUrl
                            ? "text-emerald-700 font-semibold"
                            : "text-zinc-400"
                        }
                      >
                        {item.fileUrl ? "File Terupload" : "PDF Otomatis"}
                      </span>
                    </div>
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

                  <a
                    href={downloadHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 hover:text-emerald-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      if (editingIdx === idx) setEditingIdx(null);
                      onDeleteGenesis(idx);
                    }}
                    aria-label="Hapus karya"
                    className="p-1.5 rounded-full text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-6">
                      <FieldLabel label="Judul Karya / Studi Kasus" />
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateGenesis(idx, { title: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel label="Status" />
                      <input
                        type="text"
                        value={item.badge}
                        onChange={(e) =>
                          updateGenesis(idx, { badge: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel label="Lini Produk" />
                      <input
                        type="text"
                        value={item.productLine}
                        onChange={(e) =>
                          updateGenesis(idx, { productLine: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel label="Kategori" />
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) =>
                          updateGenesis(idx, { category: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel label="File Studi Kasus (Upload PDF/DOCX/PPTX/ZIP atau URL)" />
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={item.fileUrl || ""}
                        onChange={(e) =>
                          updateGenesis(idx, { fileUrl: e.target.value })
                        }
                        placeholder="Kosongkan untuk PDF ringkasan otomatis, atau upload file..."
                        className={inputClass}
                      />
                      <FileUploadButton
                        accept={DOCUMENT_FILE_ACCEPT}
                        label={item.fileUrl ? "Ganti File" : "Upload File"}
                        onUploaded={(url) =>
                          updateGenesis(idx, { fileUrl: url })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel label="Ringkasan Karya" />
                    <textarea
                      rows={3}
                      value={item.desc}
                      onChange={(e) =>
                        updateGenesis(idx, { desc: e.target.value })
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="flex justify-end pt-2 border-t border-zinc-200/70">
                    <SaveButton
                      onClick={() => {
                        onSaveAll(true);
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
