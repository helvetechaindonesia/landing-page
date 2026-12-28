"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { LegalDocsCMS } from "@/domain/types";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface LegalDocsEditorProps {
  legalDocs: LegalDocsCMS;
  saving: boolean;
  onChange: (next: LegalDocsCMS) => void;
  onSave: () => void;
}

export default function LegalDocsEditor({
  legalDocs,
  saving,
  onChange,
  onSave,
}: LegalDocsEditorProps) {
  return (
    <SectionCard
      title="Dokumen Hukum Resmi (Terms, Privacy, SLA)"
      description="Atur parameter resmi badan hukum, tanggal berlaku, dan SLA teknis — tersinkron langsung ke halaman /terms, /privacy, dan /sla."
      action={<SaveButton onClick={onSave} saving={saving} />}
    >
      <div className="flex flex-wrap gap-2 pb-2">
        <Link
          href="/terms"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F4F2] hover:bg-emerald-50 border border-zinc-200 text-xs font-semibold text-zinc-800 hover:text-emerald-800 transition-colors"
        >
          <span>Lihat /terms</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/privacy"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F4F2] hover:bg-emerald-50 border border-zinc-200 text-xs font-semibold text-zinc-800 hover:text-emerald-800 transition-colors"
        >
          <span>Lihat /privacy</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/sla"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F4F2] hover:bg-emerald-50 border border-zinc-200 text-xs font-semibold text-zinc-800 hover:text-emerald-800 transition-colors"
        >
          <span>Lihat /sla</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FieldLabel label="Tanggal Berlaku Efektif" />
          <input
            type="text"
            value={legalDocs.effectiveDate}
            onChange={(e) =>
              onChange({ ...legalDocs, effectiveDate: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Target Uptime SLA" />
          <input
            type="text"
            value={legalDocs.slaUptime}
            onChange={(e) =>
              onChange({ ...legalDocs, slaUptime: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <FieldLabel label="Waktu Respon P1 (Kritis)" />
          <input
            type="text"
            value={legalDocs.slaP1Response}
            onChange={(e) =>
              onChange({ ...legalDocs, slaP1Response: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Waktu Respon P2 (Mayor)" />
          <input
            type="text"
            value={legalDocs.slaP2Response}
            onChange={(e) =>
              onChange({ ...legalDocs, slaP2Response: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Waktu Respon P3 (Minor)" />
          <input
            type="text"
            value={legalDocs.slaP3Response}
            onChange={(e) =>
              onChange({ ...legalDocs, slaP3Response: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <FieldLabel label="Deklarasi Resmi Badan Hukum (Terms of Service)" />
        <textarea
          rows={3}
          value={legalDocs.termsDeclaration}
          onChange={(e) =>
            onChange({ ...legalDocs, termsDeclaration: e.target.value })
          }
          className={textareaClass}
        />
      </div>

      <div>
        <FieldLabel label="Ringkasan Pengendali Data (Privacy Policy · UU PDP)" />
        <textarea
          rows={2}
          value={legalDocs.privacySummary}
          onChange={(e) =>
            onChange({ ...legalDocs, privacySummary: e.target.value })
          }
          className={textareaClass}
        />
      </div>
    </SectionCard>
  );
}
