"use client";

import type {
  LicenseTier,
  ProductLandingCMS,
  ProductTypeKind,
} from "@/domain/types";
import type { StandardSpecLabel } from "@/services/product.service";
import {
  FieldLabel,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface LicensingSectionEditorProps {
  landing: ProductLandingCMS;
  productType: ProductTypeKind;
  standardSpecs: { label: StandardSpecLabel; value: string }[];
  licenseTiers: LicenseTier[];
  matchedTier?: LicenseTier;
  onUpdateStandardSpec: (label: StandardSpecLabel, value: string) => void;
  onUpdateLanding: (patch: Partial<ProductLandingCMS>) => void;
}

export default function LicensingSectionEditor({
  landing,
  productType,
  standardSpecs,
  licenseTiers,
  matchedTier,
  onUpdateStandardSpec,
  onUpdateLanding,
}: LicensingSectionEditorProps) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FieldLabel label="Skema Lisensi" />
          <select
            value={standardSpecs[0]?.value || "Prime"}
            onChange={(e) => onUpdateStandardSpec("Lisensi", e.target.value)}
            className={inputClass}
          >
            {licenseTiers.map((tier) => (
              <option key={tier.id} value={tier.licenseName}>
                {tier.licenseName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel label="Jenis Produk" />
          <select
            value={standardSpecs[1]?.value || productType}
            onChange={(e) =>
              onUpdateStandardSpec("Jenis Produk", e.target.value)
            }
            className={inputClass}
          >
            <option value="SaaS">SaaS (Non-Customize)</option>
            <option value="Customize SaaS">Customize SaaS</option>
            <option value="Jual Lepas">Jual Lepas</option>
          </select>
        </div>
      </div>

      <div>
        <FieldLabel
          label="Judul Kartu Lisensi"
          hint="Tampil sebagai judul besar di kartu Lisensi halaman produk"
        />
        <input
          type="text"
          value={landing.licenseTitle ?? matchedTier?.tagline ?? ""}
          onChange={(e) => onUpdateLanding({ licenseTitle: e.target.value })}
          placeholder={matchedTier?.tagline || "Judul Kartu Lisensi..."}
          className={inputClass}
        />
      </div>

      <div>
        <FieldLabel label="Catatan Penjelasan Lisensi / Rate Card" />
        <textarea
          rows={4}
          value={landing.licenseNote}
          onChange={(e) => onUpdateLanding({ licenseNote: e.target.value })}
          className={textareaClass}
        />
      </div>
    </div>
  );
}
