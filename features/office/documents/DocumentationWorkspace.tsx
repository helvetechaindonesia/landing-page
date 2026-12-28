"use client";

import { useState } from "react";
import type { CaseStudy, EditorialDocument } from "@/domain/types";
import type { OfficeModuleProps } from "@/features/office/shared/types";
import DocumentComposerForm from "./DocumentComposerForm";
import GenesisArchiveEditor from "./GenesisArchiveEditor";
import PublicationsListEditor from "./PublicationsListEditor";

export default function DocumentationWorkspace({
  cms,
  saving,
  onSave,
}: OfficeModuleProps) {
  const [docs, setDocs] = useState<EditorialDocument[]>(cms.documents);
  const [genesis, setGenesis] = useState<CaseStudy[]>(cms.genesisArchive);
  const [composerSection, setComposerSection] = useState<
    "publikasi" | "genesis" | null
  >(null);

  const handleCreatePublication = (nextDoc: EditorialDocument) => {
    const nextDocs = [nextDoc, ...docs];
    setDocs(nextDocs);
    onSave(
      { documents: nextDocs, genesisArchive: genesis },
      {
        module: "Pustaka & Karya",
        summary: `Menambahkan dokumen "${nextDoc.title}"`,
      }
    );
  };

  const handleCreateGenesis = (nextItem: CaseStudy) => {
    const nextGenesis = [nextItem, ...genesis];
    setGenesis(nextGenesis);
    onSave(
      { documents: docs, genesisArchive: nextGenesis },
      {
        module: "Pustaka & Karya",
        summary: `Menambahkan rekam jejak karya "${nextItem.title}"`,
      }
    );
  };

  const handleDeleteDoc = (id: string) => {
    const nextDocs = docs.filter((d) => d.id !== id);
    setDocs(nextDocs);
    onSave(
      { documents: nextDocs, genesisArchive: genesis },
      {
        module: "Pustaka & Karya",
        summary: "Menghapus 1 dokumen dari Daftar Publikasi & Panduan",
      }
    );
  };

  const handleDeleteGenesis = (idx: number) => {
    const nextGenesis = genesis.filter((_, i) => i !== idx);
    setGenesis(nextGenesis);
    onSave(
      { documents: docs, genesisArchive: nextGenesis },
      {
        module: "Pustaka & Karya",
        summary: "Menghapus 1 item dari Rekam Jejak Karya (Genesis)",
      }
    );
  };

  const saveAll = () => {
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
  };

  return (
    <div className="space-y-6">
      {composerSection && (
        <DocumentComposerForm
          key={composerSection}
          initialSection={composerSection}
          genesisCount={genesis.length}
          saving={saving}
          onClose={() => setComposerSection(null)}
          onCreatePublication={handleCreatePublication}
          onCreateGenesis={handleCreateGenesis}
        />
      )}

      <PublicationsListEditor
        docs={docs}
        saving={saving}
        onChangeDocs={setDocs}
        onDeleteDoc={handleDeleteDoc}
        onOpenComposer={() => setComposerSection("publikasi")}
        onSaveAll={saveAll}
      />

      <GenesisArchiveEditor
        genesis={genesis}
        saving={saving}
        onChangeGenesis={setGenesis}
        onDeleteGenesis={handleDeleteGenesis}
        onOpenComposer={() => setComposerSection("genesis")}
        onSaveAll={saveAll}
      />
    </div>
  );
}
