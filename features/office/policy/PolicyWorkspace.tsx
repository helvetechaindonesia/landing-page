"use client";

import { useState } from "react";
import type { LegalDocsCMS, PartnershipPrinciple } from "@/domain/types";
import type { OfficeModuleProps } from "@/features/office/shared/types";
import LegalDocsEditor from "./LegalDocsEditor";
import PrinciplesListEditor from "./PrinciplesListEditor";

export default function PolicyWorkspace({
  cms,
  saving,
  onSave,
}: OfficeModuleProps) {
  const [principles, setPrinciples] = useState<PartnershipPrinciple[]>(
    cms.principles
  );
  const [legalDocs, setLegalDocs] = useState<LegalDocsCMS>(cms.legalDocs);

  const handleSave = () => {
    const cleaned = principles.map((p, i) => ({
      ...p,
      index: String(i + 1).padStart(2, "0"),
      notes: (p.notes || []).map((n) => n.trim()).filter(Boolean),
    }));
    setPrinciples(cleaned);
    onSave(
      { principles: cleaned, legalDocs },
      {
        module: "Kebijakan & Legal",
        summary: `Memperbarui ${cleaned.length} kartu kebijakan & metadata dokumen hukum`,
      }
    );
  };

  return (
    <div className="space-y-6">
      <PrinciplesListEditor
        principles={principles}
        saving={saving}
        onChangePrinciples={setPrinciples}
        onSave={handleSave}
      />
      <LegalDocsEditor
        legalDocs={legalDocs}
        saving={saving}
        onChange={setLegalDocs}
        onSave={handleSave}
      />
    </div>
  );
}
