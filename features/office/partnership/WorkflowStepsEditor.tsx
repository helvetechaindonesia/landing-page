"use client";

import { useState } from "react";
import type { WorkflowStep } from "@/domain/types";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface WorkflowStepsEditorProps {
  steps: WorkflowStep[];
  saving: boolean;
  onUpdateStep: (idx: number, patch: Partial<WorkflowStep>) => void;
  onSave: () => void;
}

export default function WorkflowStepsEditor({
  steps,
  saving,
  onUpdateStep,
  onSave,
}: WorkflowStepsEditorProps) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const activeStep = steps[activeStepIdx] || steps[0];

  return (
    <SectionCard
      title="Alur Kemitraan (01–05)"
      description="Edit judul dan 2 blok penjelasan untuk setiap langkah di halaman Partnership."
      action={<SaveButton onClick={onSave} saving={saving} />}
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
                  onUpdateStep(activeStepIdx, { title: e.target.value })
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
                  onUpdateStep(activeStepIdx, { headline: e.target.value })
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
                onUpdateStep(activeStepIdx, { detailPrimary: e.target.value })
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
                onUpdateStep(activeStepIdx, {
                  detailSecondary: e.target.value,
                })
              }
              className={textareaClass}
            />
          </div>
        </div>
      )}
    </SectionCard>
  );
}
