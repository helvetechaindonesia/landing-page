"use client";

import { useState } from "react";
import type { StrategicPartner, WorkflowStep } from "@/domain/types";
import type { OfficeModuleProps } from "@/features/office/shared/types";
import PartnersCarouselEditor from "./PartnersCarouselEditor";
import WorkflowStepsEditor from "./WorkflowStepsEditor";

export default function PartnershipWorkspace({
  cms,
  saving,
  onSave,
}: OfficeModuleProps) {
  const [steps, setSteps] = useState<WorkflowStep[]>(cms.workflowSteps);
  const [partners, setPartners] = useState<StrategicPartner[]>(cms.partners);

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
        summary: `Memperbarui ${steps.length} tahapan alur kemitraan dan ${partners.length} mitra strategis`,
      }
    );
  };

  return (
    <div className="space-y-6">
      <WorkflowStepsEditor
        steps={steps}
        saving={saving}
        onUpdateStep={updateStep}
        onSave={handleSave}
      />

      <PartnersCarouselEditor
        partners={partners}
        saving={saving}
        onAddPartner={addPartner}
        onUpdatePartner={updatePartner}
        onDeletePartner={deletePartner}
        onSave={handleSave}
      />
    </div>
  );
}
