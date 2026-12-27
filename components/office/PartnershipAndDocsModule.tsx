"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  FlaskConical,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { SiteCMSData } from "@/lib/cms-types";
import type {
  CaseStudy,
  DocumentCategory,
  EditorialDocument,
  StrategicPartner,
  WorkflowStep,
} from "@/lib/helvetecha-data";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/components/office/OfficeUI";

interface ModuleProps {
  cms: SiteCMSData;
  saving: boolean;
  onSave: (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => void;
}

export function PartnershipModule({ cms, saving, onSave }: ModuleProps) {
  const [steps, setSteps] = useState<WorkflowStep[]>(cms.workflowSteps);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [partners, setPartners] = useState<StrategicPartner[]>(cms.partners);

  const activeStep = steps[activeStepIdx] || steps[0];

  const updateStep = (idx: number, patch: Partial<WorkflowStep>) => {
    setSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const addPartner = () => {
    const nextCode = String(partners.length + 1).padStart(2, "0");
    setPartners((prev) => [
      ...prev,
      { code: nextCode, name: "Mitra Baru", sector: "Sektor Industri" },
    ]);
  };

  const updatePartner = (idx: number, patch: Partial<StrategicPartner>) => {
    setPartners((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, ...patch } : p))
    );
  };

  const deletePartner = (idx: number) => {
    if (partners.length <= 1) return;
    setPartners((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    onSave(
      { workflowSteps: steps, partners },
      {
        module: "Kemitraan & Mitra",
        summary: `Memperbarui 5 tahapan alur kemitraan dan ${partners.length} mitra strategis`,
      }
    );
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Alur Kemitraan (01–05)"
        description="Edit judul dan 2 blok penjelasan untuk setiap langkah di halaman Partnership."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        <div className="flex flex-wrap gap-2">
          {steps.map((s, i) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setActiveStepIdx(i)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                i === activeStepIdx
                  ? "bg-emerald-600 text-white"
                  : "bg-[#F4F4F2] text-zinc-700 hover:bg-zinc-200/70"
              }`}
            >
              {s.step} · {s.title}
            </button>
          ))}
        </div>

        {activeStep && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Nama Langkah (di bawah lingkaran)" />
                <input
                  type="text"
                  value={activeStep.title}
                  onChange={(e) =>
                    updateStep(activeStepIdx, { title: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel label="Judul Utama Langkah" />
                <input
                  type="text"
                  value={activeStep.headline}
                  onChange={(e) =>
                    updateStep(activeStepIdx, { headline: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <FieldLabel label="Blok Penjelasan 1" />
              <textarea
                rows={3}
                value={activeStep.detailPrimary}
                onChange={(e) =>
                  updateStep(activeStepIdx, { detailPrimary: e.target.value })
                }
                className={textareaClass}
              />
            </div>

            <div>
              <FieldLabel label="Blok Penjelasan 2" />
              <textarea
                rows={3}
                value={activeStep.detailSecondary}
                onChange={(e) =>
                  updateStep(activeStepIdx, { detailSecondary: e.target.value })
                }
                className={textareaClass}
              />
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Daftar Mitra & Kolaborator (Circle Carousel)"
        description="Tampil pada carousel lingkaran dengan efek kedalaman di halaman Partnership."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addPartner}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-zinc-300 hover:border-emerald-600 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Mitra</span>
            </button>
            <SaveButton onClick={handleSave} saving={saving} />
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
                    updatePartner(idx, { name: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Nama Mitra"
                />
                <input
                  type="text"
                  value={partner.sector}
                  onChange={(e) =>
                    updatePartner(idx, { sector: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Sektor Industri"
                />
              </div>
              {partners.length > 1 && (
                <button
                  type="button"
                  onClick={() => deletePartner(idx)}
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
    </div>
  );
}

const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  publikasi: "Publikasi & Profil",
  "product-line": "Majalah Produk",
  pembayaran: "Kebijakan Pembayaran",
};

const DOC_ACCEPT = ".pdf,.doc,.docx,.pptx,.zip";

export function DocumentationModule({ cms, saving, onSave }: ModuleProps) {
  const [docs, setDocs] = useState<EditorialDocument[]>(cms.documents);
  const [genesis, setGenesis] = useState<CaseStudy[]>(cms.genesisArchive);

  // Scannable UI state: only 1 editor open at a time, plus optional composer drawer
  const [showComposer, setShowComposer] = useState(false);
  const [docFilter, setDocFilter] = useState<"semua" | DocumentCategory>(
    "semua"
  );
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [editingGenesisIdx, setEditingGenesisIdx] = useState<number | null>(
    null
  );

  // Composer state for adding a brand-new Document + File Upload
  const [newSection, setNewSection] = useState<"publikasi" | "genesis">(
    "publikasi"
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

  const handleCreateAndPublish = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newTitle.trim() || !newSummary.trim()) {
      setFormError("Judul dan ringkasan dokumen wajib diisi.");
      return;
    }

    if (newSection === "publikasi") {
      const nextDoc: EditorialDocument = {
        id: `doc-${Date.now()}`,
        category: newCategory,
        categoryLabel: CATEGORY_LABELS[newCategory],
        format: newFormat.trim() || "PDF",
        edition: newEdition.trim() || "Edisi 2026",
        title: newTitle.trim(),
        summary: newSummary.trim(),
        keyPoints: newKeyPoints.map((s) => s.trim()).filter(Boolean),
        fileUrl: newFileUrl.trim(),
      };
      const nextDocs = [nextDoc, ...docs];
      setDocs(nextDocs);
      onSave(
        { documents: nextDocs, genesisArchive: genesis },
        {
          module: "Pustaka & Karya",
          summary: `Menambahkan dokumen "${nextDoc.title}"`,
        }
      );
    } else {
      const nextCode = `GS-${String(genesis.length + 1).padStart(2, "0")}`;
      const nextItem: CaseStudy = {
        index: nextCode,
        badge: newBadge.trim() || "Genesis · Portfolio",
        productLine: newProductLine.trim() || "Safron",
        title: newTitle.trim(),
        category: newFormat.trim() || "Studi Kasus",
        desc: newSummary.trim(),
        image: "/images/proj_aura.png",
        fileUrl: newFileUrl.trim(),
      };
      const nextGenesis = [nextItem, ...genesis];
      setGenesis(nextGenesis);
      onSave(
        { documents: docs, genesisArchive: nextGenesis },
        {
          module: "Pustaka & Karya",
          summary: `Menambahkan rekam jejak karya "${nextItem.title}"`,
        }
      );
    }

    setNewTitle("");
    setNewSummary("");
    setNewKeyPoints([""]);
    setNewFileUrl("");
    setShowComposer(false);
  };

  const updateDoc = (id: string, patch: Partial<EditorialDocument>) => {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const updateDocKeyPoint = (docId: string, idx: number, value: string) => {
    setDocs((prev) =>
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
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId ? { ...d, keyPoints: [...d.keyPoints, ""] } : d
      )
    );
  };

  const removeDocKeyPoint = (docId: string, idx: number) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? { ...d, keyPoints: d.keyPoints.filter((_, i) => i !== idx) }
          : d
      )
    );
  };

  const deleteDoc = (id: string) => {
    const nextDocs = docs.filter((d) => d.id !== id);
    setDocs(nextDocs);
    if (editingDocId === id) setEditingDocId(null);
    onSave(
      { documents: nextDocs, genesisArchive: genesis },
      {
        module: "Pustaka & Karya",
        summary: "Menghapus 1 dokumen dari Daftar Publikasi & Panduan",
      }
    );
  };

  const updateGenesis = (idx: number, patch: Partial<CaseStudy>) => {
    setGenesis((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const deleteGenesis = (idx: number) => {
    const nextGenesis = genesis.filter((_, i) => i !== idx);
    setGenesis(nextGenesis);
    if (editingGenesisIdx === idx) setEditingGenesisIdx(null);
    onSave(
      { documents: docs, genesisArchive: nextGenesis },
      {
        module: "Pustaka & Karya",
        summary: "Menghapus 1 item dari Rekam Jejak Karya (Genesis)",
      }
    );
  };

  const saveAll = (closeEditors = false) => {
    const cleanedDocs = docs.map((d) => ({
      ...d,
      keyPoints: d.keyPoints.map((k) => k.trim()).filter(Boolean),
    }));
    setDocs(cleanedDocs);
    onSave(
      { documents: cleanedDocs, genesisArchive: genesis },
      {
        module: "Pustaka & Karya",
        summary: `Memperbarui ${cleanedDocs.length} publikasi dan ${genesis.length} rekam jejak karya`,
      }
    );
    if (closeEditors) {
      setEditingDocId(null);
      setEditingGenesisIdx(null);
    }
  };

  const visibleDocs =
    docFilter === "semua"
      ? docs
      : docs.filter((d) => d.category === docFilter);

  return (
    <div className="space-y-6">
      {/* 1. COMPOSER BAR — COLLAPSIBLE SO LIST STAYS CLEAN & SCANNABLE */}
      {showComposer ? (
        <SectionCard
          title="Input & Upload Dokumen Baru"
          description="Unggah file dokumen (PDF, DOCX, PPTX, ZIP) beserta informasi lengkapnya."
          action={
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4F4F2] hover:bg-zinc-200/80 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Tutup Form</span>
            </button>
          }
        >
          <form onSubmit={handleCreateAndPublish} className="space-y-4">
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
                accept={DOC_ACCEPT}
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
                <span>
                  {saving ? "Menyimpan..." : "Publikasikan Dokumen"}
                </span>
              </button>
            </div>
          </form>
        </SectionCard>
      ) : null}

      {/* 2. DAFTAR PUBLIKASI & PANDUAN — CLEAN SCANNABLE LIST WITH INLINE SINGLE-ITEM EDIT */}
      <SectionCard
        title="Daftar Publikasi & Panduan"
        description="Klik Edit pada salah satu baris untuk mengubah isi, poin utama, atau mengganti file dokumen."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setNewSection("publikasi");
                setShowComposer(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Dokumen</span>
            </button>
            <SaveButton onClick={() => saveAll(false)} saving={saving} />
          </div>
        }
      >
        {/* Category Filter Strip */}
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

        {/* Clean Single-Row Index List */}
        <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
          {visibleDocs.map((doc, idx) => {
            const isEditing = editingDocId === doc.id;
            const downloadHref =
              doc.fileUrl ||
              `/api/documents/download?type=doc&id=${encodeURIComponent(doc.id)}`;

            return (
              <div key={doc.id}>
                {/* Compact Readable Summary Row */}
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
                      onClick={() =>
                        setEditingDocId(isEditing ? null : doc.id)
                      }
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
                      onClick={() => deleteDoc(doc.id)}
                      aria-label="Hapus dokumen"
                      className="p-1.5 rounded-full text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Spacious Full-Width Inline Editor (Only When Selected) */}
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
                              categoryLabel: CATEGORY_LABELS[cat],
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
                          accept={DOC_ACCEPT}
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

                    {/* Individual Key Points Editor */}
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
                        onClick={() => saveAll(true)}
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

      {/* 3. DAFTAR REKAM JEJAK KARYA (GENESIS) — SAME SCANNABLE ROW LIST */}
      <SectionCard
        title="Daftar Rekam Jejak Karya & Mitra Pilot (Genesis)"
        description="Daftar studi kasus & deklarasi pilot RnD dengan bentuk editor yang seragam."
        action={
          <button
            type="button"
            onClick={() => {
              setNewSection("genesis");
              setShowComposer(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Karya</span>
          </button>
        }
      >
        <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
          {genesis.map((item, idx) => {
            const isEditing = editingGenesisIdx === idx;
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
                      onClick={() =>
                        setEditingGenesisIdx(isEditing ? null : idx)
                      }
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
                      onClick={() => deleteGenesis(idx)}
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
                          accept={DOC_ACCEPT}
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
                        onClick={() => saveAll(true)}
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
    </div>
  );
}
