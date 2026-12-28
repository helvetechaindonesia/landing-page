"use client";

import { useState } from "react";
import { Download, Pencil, Plus, Trash2, X } from "lucide-react";
import type { DocumentCategory, EditorialDocument } from "@/domain/types";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";
import {
  DOCUMENT_CATEGORY_LABELS,
  DOCUMENT_FILE_ACCEPT,
} from "./DocumentComposerForm";

interface PublicationsListEditorProps {
  docs: EditorialDocument[];
  saving: boolean;
  onChangeDocs: React.Dispatch<React.SetStateAction<EditorialDocument[]>>;
  onDeleteDoc: (id: string) => void;
  onOpenComposer: () => void;
  onSaveAll: (closeEditors?: boolean) => void;
}

export default function PublicationsListEditor({
  docs,
  saving,
  onChangeDocs,
  onDeleteDoc,
  onOpenComposer,
  onSaveAll,
}: PublicationsListEditorProps) {
  const [docFilter, setDocFilter] = useState<"semua" | DocumentCategory>(
    "semua"
  );
  const [editingDocId, setEditingDocId] = useState<string | null>(null);

  const updateDoc = (id: string, patch: Partial<EditorialDocument>) => {
    onChangeDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  };

  const updateDocKeyPoint = (docId: string, idx: number, value: string) => {
    onChangeDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              keyPoints: d.keyPoints.map((pt, i) => (i === idx ? value : pt)),
            }
          : d
      )
    );
  };

  const addDocKeyPoint = (docId: string) => {
    onChangeDocs((prev) =>
      prev.map((d) =>
        d.id === docId ? { ...d, keyPoints: [...d.keyPoints, ""] } : d
      )
    );
  };

  const removeDocKeyPoint = (docId: string, idx: number) => {
    onChangeDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? { ...d, keyPoints: d.keyPoints.filter((_, i) => i !== idx) }
          : d
      )
    );
  };

  const visibleDocs =
    docFilter === "semua"
      ? docs
      : docs.filter((d) => d.category === docFilter);

  return (
    <SectionCard
      title="Daftar Publikasi & Panduan"
      description="Klik Edit pada salah satu baris untuk mengubah isi, poin utama, atau mengganti file dokumen."
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Dokumen</span>
          </button>
          <SaveButton onClick={() => onSaveAll(false)} saving={saving} />
        </div>
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: "semua", label: `Semua (${docs.length})` },
            {
              id: "publikasi",
              label: `Publikasi (${docs.filter((d) => d.category === "publikasi").length})`,
            },
            {
              id: "product-line",
              label: `Product Line (${docs.filter((d) => d.category === "product-line").length})`,
            },
            {
              id: "pembayaran",
              label: `Pembayaran (${docs.filter((d) => d.category === "pembayaran").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setDocFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              docFilter === tab.id
                ? "bg-zinc-900 text-white"
                : "bg-[#F4F4F2] text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
        {visibleDocs.map((doc, idx) => {
          const isEditing = editingDocId === doc.id;
          const downloadHref =
            doc.fileUrl ||
            `/api/documents/download?type=doc&id=${encodeURIComponent(doc.id)}`;

          return (
            <div key={doc.id}>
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
                      {doc.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[11px] text-zinc-500">
                      <span className="font-semibold text-emerald-700">
                        {doc.categoryLabel}
                      </span>
                      <span>·</span>
                      <span className="font-mono">{doc.format}</span>
                      <span>·</span>
                      <span>{doc.edition}</span>
                      <span>·</span>
                      <span
                        className={
                          doc.fileUrl
                            ? "text-emerald-700 font-semibold"
                            : "text-zinc-400"
                        }
                      >
                        {doc.fileUrl ? "File Terupload" : "PDF Otomatis"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingDocId(isEditing ? null : doc.id)}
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
                    title="Unduh dokumen"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 hover:text-emerald-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      if (editingDocId === doc.id) setEditingDocId(null);
                      onDeleteDoc(doc.id);
                    }}
                    aria-label="Hapus dokumen"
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
                      <FieldLabel label="Judul Dokumen" />
                      <input
                        type="text"
                        value={doc.title}
                        onChange={(e) =>
                          updateDoc(doc.id, { title: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel label="Kategori" />
                      <select
                        value={doc.category}
                        onChange={(e) => {
                          const cat = e.target.value as DocumentCategory;
                          updateDoc(doc.id, {
                            category: cat,
                            categoryLabel: DOCUMENT_CATEGORY_LABELS[cat],
                          });
                        }}
                        className={inputClass}
                      >
                        <option value="publikasi">Publikasi</option>
                        <option value="product-line">Product Line</option>
                        <option value="pembayaran">Pembayaran</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel label="Format" />
                      <input
                        type="text"
                        value={doc.format}
                        onChange={(e) =>
                          updateDoc(doc.id, { format: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel label="Edisi" />
                      <input
                        type="text"
                        value={doc.edition}
                        onChange={(e) =>
                          updateDoc(doc.id, { edition: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel label="File Dokumen (Upload PDF/DOCX/PPTX/ZIP atau URL)" />
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={doc.fileUrl || ""}
                        onChange={(e) =>
                          updateDoc(doc.id, { fileUrl: e.target.value })
                        }
                        placeholder="Kosongkan untuk PDF ringkasan otomatis, atau upload file..."
                        className={inputClass}
                      />
                      <FileUploadButton
                        accept={DOCUMENT_FILE_ACCEPT}
                        label={doc.fileUrl ? "Ganti File" : "Upload File"}
                        onUploaded={(url) =>
                          updateDoc(doc.id, { fileUrl: url })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel label="Ringkasan Dokumen" />
                    <textarea
                      rows={3}
                      value={doc.summary}
                      onChange={(e) =>
                        updateDoc(doc.id, { summary: e.target.value })
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <FieldLabel label="Poin Utama Isi Dokumen" />
                      <button
                        type="button"
                        onClick={() => addDocKeyPoint(doc.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 hover:text-emerald-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Poin</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {doc.keyPoints.map((pt, ptIdx) => (
                        <div
                          key={`${doc.id}-kp-${ptIdx}`}
                          className="flex items-center gap-2"
                        >
                          <span className="font-mono text-[11px] text-zinc-400 w-5 text-right shrink-0">
                            {String(ptIdx + 1).padStart(2, "0")}
                          </span>
                          <input
                            type="text"
                            value={pt}
                            onChange={(e) =>
                              updateDocKeyPoint(doc.id, ptIdx, e.target.value)
                            }
                            placeholder="Tulis poin utama..."
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={() => removeDocKeyPoint(doc.id, ptIdx)}
                            aria-label="Hapus poin"
                            className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:text-rose-600 cursor-pointer shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-zinc-200/70">
                    <SaveButton
                      onClick={() => {
                        onSaveAll(true);
                        setEditingDocId(null);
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
