"use client";

import type { ProductLandingCMS } from "@/domain/types";
import {
  FieldLabel,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface ClosingContactSectionEditorProps {
  productTitle: string;
  landing: ProductLandingCMS;
  onUpdateLanding: (patch: Partial<ProductLandingCMS>) => void;
}

export default function ClosingContactSectionEditor({
  productTitle,
  landing,
  onUpdateLanding,
}: ClosingContactSectionEditorProps) {
  return (
    <>
      <div className="rounded-2xl bg-zinc-900 p-6 text-white space-y-2">
        <p className="text-xl font-bold tracking-tight">
          {landing.closingHeadline}
        </p>
        <p className="text-xs text-zinc-300 leading-relaxed max-w-2xl">
          {landing.closingDescription}
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <FieldLabel label="Judul Banner Penutup" />
          <input
            type="text"
            value={landing.closingHeadline}
            onChange={(e) =>
              onUpdateLanding({ closingHeadline: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Deskripsi Banner Penutup" />
          <textarea
            rows={2}
            value={landing.closingDescription}
            onChange={(e) =>
              onUpdateLanding({ closingDescription: e.target.value })
            }
            className={textareaClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
          <h4 className="text-xs font-bold text-zinc-900">
            Template Pesan WhatsApp ({productTitle})
          </h4>
          <textarea
            rows={7}
            value={landing.waTemplate}
            onChange={(e) => onUpdateLanding({ waTemplate: e.target.value })}
            className={textareaClass}
          />
        </div>

        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
          <h4 className="text-xs font-bold text-zinc-900">
            Template Email Gmail ({productTitle})
          </h4>
          <div>
            <FieldLabel label="Subjek Email" />
            <input
              type="text"
              value={landing.emailSubject}
              onChange={(e) =>
                onUpdateLanding({ emailSubject: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Isi Email" />
            <textarea
              rows={4}
              value={landing.emailBody}
              onChange={(e) => onUpdateLanding({ emailBody: e.target.value })}
              className={textareaClass}
            />
          </div>
        </div>
      </div>
    </>
  );
}
