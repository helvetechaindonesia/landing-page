"use client";

import { useState } from "react";
import { CheckCircle2, FileText, FlaskConical, Plus, X } from "lucide-react";
import type {
  CaseStudy,
  DocumentCategory,
  EditorialDocument,
} from "@/domain/types";
import {
  FieldLabel,
  FileUploadButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  publikasi: "Publikasi & Profil",
  "product-line": "Majalah Produk",
  pembayaran: "Kebijakan Pembayaran",
};

export const DOCUMENT_FILE_ACCEPT = ".pdf,.doc,.docx,.pptx,.zip";

interface DocumentComposerFormProps {
  initialSection: "publikasi" | "genesis";
  genesisCount: number;
  saving: boolean;
  onClose: () => void;
  onCreatePublication: (doc: EditorialDocument) => void;
  onCreateGenesis: (item: CaseStudy) => void;
}

export default function DocumentComposerForm({
  initialSection,
  genesisCount,
  saving,
  onClose,
  onCreatePublication,
  onCreateGenesis,
}: DocumentComposerFormProps) {
  const [newSection, setNewSection] = useState<"publikasi" | "genesis">(
    initialSection
  );
  const [newCategory, setNewCategory] =
    useState<DocumentCategory>("publikasi");
  const [newTitle, setNewTitle] = useState("");
  const [newFormat, setNewFormat] = useState("PDF");
  const [newEdition, setNewEdition] = useState("Edisi 2026");
  const [newProductLine, setNewProductLine] = useState("Safron");
  const [newBadge, setNewBadge] = useState("Genesis · Pilot RnD");
  const [newSummary, setNewSummary] = useState("");
  const [newKeyPoints, setNewKeyPoints] = useState<string[]>([""]);
  const [newFileUrl, setNewFileUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newTitle.trim() || !newSummary.trim()) {
      setFormError("Judul dan ringkasan dokumen wajib diisi.");
      return;
    }

    if (newSection === "publikasi") {
      onCreatePublication({
        id: `doc-${Date.now()}`,
        category: newCategory,
        categoryLabel: DOCUMENT_CATEGORY_LABELS[newCategory],
        format: newFormat.trim() || "PDF",
        edition: newEdition.trim() || "Edisi 2026",
        title: newTitle.trim(),
        summary: newSummary.trim(),
        keyPoints: newKeyPoints.map((s) => s.trim()).filter(Boolean),
        fileUrl: newFileUrl.trim(),
      });
    } else {
      const nextCode = `GS-${String(genesisCount + 1).padStart(2, "0")}`;
      onCreateGenesis({
        index: nextCode,
        badge: newBadge.trim() || "Genesis · Portfolio",
        productLine: newProductLine.trim() || "Safron",
        title: newTitle.trim(),
        category: newFormat.trim() || "Studi Kasus",
        desc: newSummary.trim(),
        image: "/images/proj_aura.webp",
        fileUrl: newFileUrl.trim(),
      });
    }

    onClose();
  };

  return (
    <SectionCard
      title="Input & Upload Dokumen Baru"
      description="Unggah file dokumen (PDF, DOCX, PPTX, ZIP) beserta informasi lengkapnya."
      action={
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4F4F2] hover:bg-zinc-200/80 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>Tutup Form</span>
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="inline-flex p-1 rounded-full bg-[#F4F4F2] border border-zinc-200/90">
          <button
            type="button"
            onClick={() => setNewSection("publikasi")}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              newSection === "publikasi"
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Publikasi &amp; Panduan</span>
          </button>
          <button
            type="button"
            onClick={() => setNewSection("genesis")}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              newSection === "genesis"
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Rekam Jejak Karya (Genesis)</span>
          </button>
        </div>

        {formError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-800">
            {formError}
          </div>
        )}

        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-bold text-zinc-900">
              File Dokumen Unduhan
            </p>
            {newFileUrl ? (
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1.5 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{newFileUrl}</span>
              </p>
            ) : (
              <p className="text-[11px] text-zinc-500">
                PDF, DOC, DOCX, PPTX, atau ZIP (maks. 25 MB). Jika kosong,
                sistem otomatis menghasilkan ringkasan PDF.
              </p>
            )}
          </div>
          <FileUploadButton
            accept={DOCUMENT_FILE_ACCEPT}
            label={newFileUrl ? "Ganti File" : "Upload File"}
            onUploaded={(url) => {
              setNewFileUrl(url);
              const ext = url.split(".").pop()?.toUpperCase();
              if (ext && ext.length <= 5) setNewFormat(ext);
            }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <FieldLabel label="Judul Dokumen / Karya" />
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={
                newSection === "publikasi"
                  ? "Contoh: Helvetecha Product Line Lookbook 2026"
                  : "Contoh: Sistem ERP Terpadu PT Nusantara"
              }
              className={inputClass}
            />
          </div>

          {newSection === "publikasi" ? (
            <div>
              <FieldLabel label="Kategori" />
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as DocumentCategory)
                }
                className={inputClass}
              >
                <option value="publikasi">Publikasi</option>
                <option value="product-line">Product Line</option>
                <option value="pembayaran">Pembayaran</option>
              </select>
            </div>
          ) : (
            <div>
              <FieldLabel label="Lini Produk" />
              <input
                type="text"
                value={newProductLine}
                onChange={(e) => setNewProductLine(e.target.value)}
                placeholder="Safron / Anise / Clove / Kardamom"
                className={inputClass}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel
              label={
                newSection === "publikasi"
                  ? "Format & Halaman"
                  : "Kategori Sistem"
              }
            />
            <input
              type="text"
              value={newFormat}
              onChange={(e) => setNewFormat(e.target.value)}
              placeholder={
                newSection === "publikasi"
                  ? "PDF · 16 Hal"
                  : "Sistem Terintegrasi"
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel
              label={
                newSection === "publikasi"
                  ? "Edisi / Label"
                  : "Status Deklarasi"
              }
            />
            <input
              type="text"
              value={newSection === "publikasi" ? newEdition : newBadge}
              onChange={(e) =>
                newSection === "publikasi"
                  ? setNewEdition(e.target.value)
                  : setNewBadge(e.target.value)
              }
              placeholder={
                newSection === "publikasi"
                  ? "Edisi 2026"
                  : "Genesis · Pilot RnD"
              }
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <FieldLabel label="Ringkasan Informasi Dokumen" />
          <textarea
            rows={2}
            required
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder="Jelaskan secara singkat isi dokumen atau ruang lingkup proyek."
            className={textareaClass}
          />
        </div>

        {newSection === "publikasi" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <FieldLabel label="Poin Utama Isi Dokumen (Opsional)" />
              <button
                type="button"
                onClick={() => setNewKeyPoints((prev) => [...prev, ""])}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F4F4F2] hover:bg-zinc-200/80 text-xs font-semibold text-zinc-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Poin</span>
              </button>
            </div>
            {newKeyPoints.map((pt, i) => (
              <div key={`new-pt-${i}`} className="flex items-center gap-2">
                <input
                  type="text"
                  value={pt}
                  onChange={(e) =>
                    setNewKeyPoints((prev) =>
                      prev.map((item, idx) =>
                        idx === i ? e.target.value : item
                      )
                    )
                  }
                  placeholder={`Poin utama ${i + 1}...`}
                  className={inputClass}
                />
                {newKeyPoints.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setNewKeyPoints((prev) =>
                        prev.filter((_, idx) => idx !== i)
                      )
                    }
                    aria-label="Hapus poin"
                    className="p-2 rounded-xl bg-[#F4F4F2] text-zinc-500 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? "Menyimpan..." : "Publikasikan Dokumen"}</span>
          </button>
        </div>
      </form>
    </SectionCard>
  );
}
