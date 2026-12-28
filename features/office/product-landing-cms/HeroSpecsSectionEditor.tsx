"use client";

import type {
  DigitalProduct,
  LicenseTier,
  ProductLandingCMS,
} from "@/domain/types";
import type { StandardSpecLabel } from "@/services/product.service";
import {
  FieldLabel,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface HeroSpecsSectionEditorProps {
  product: DigitalProduct;
  landing: ProductLandingCMS;
  standardSpecs: { label: StandardSpecLabel; value: string }[];
  licenseTiers: LicenseTier[];
  onUpdateProduct: (patch: Partial<DigitalProduct>) => void;
  onUpdateLanding: (patch: Partial<ProductLandingCMS>) => void;
  onUpdateStandardSpec: (label: StandardSpecLabel, value: string) => void;
}

export default function HeroSpecsSectionEditor({
  product,
  landing,
  standardSpecs,
  licenseTiers,
  onUpdateProduct,
  onUpdateLanding,
  onUpdateStandardSpec,
}: HeroSpecsSectionEditorProps) {
  return (
    <>
      <div className="rounded-2xl studio-canvas-bg border border-zinc-200/80 p-6 space-y-3">
        <p className="text-2xl sm:text-3xl tracking-[-0.03em] leading-tight">
          <span className="font-medium text-zinc-700">{landing.heroLead} </span>
          <span className="font-extrabold text-emerald-600">
            {landing.heroHighlight}
          </span>
        </p>
        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
          {product.description}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-semibold">
            Pesan {product.title}
          </span>
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
            Lihat Fitur
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400">
          Teks Utama Hero
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Kalimat Pembuka Judul" />
            <input
              type="text"
              value={landing.heroLead}
              onChange={(e) => onUpdateLanding({ heroLead: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Kata Sorotan (Hijau Emerald)" />
            <input
              type="text"
              value={landing.heroHighlight}
              onChange={(e) =>
                onUpdateLanding({ heroHighlight: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel
              label="Tombol Utama (Standar Otomatis)"
              hint="Otomatis mengikuti nama produk"
            />
            <div className="w-full rounded-xl bg-[#F4F4F2] border border-zinc-200/80 px-3.5 py-2.5 text-sm font-semibold text-zinc-600">
              Pesan {product.title}
            </div>
          </div>
          <div>
            <FieldLabel
              label="Tombol Kedua (Standar Otomatis)"
              hint="Menuju bagian fitur/modul"
            />
            <div className="w-full rounded-xl bg-[#F4F4F2] border border-zinc-200/80 px-3.5 py-2.5 text-sm font-semibold text-zinc-600">
              Lihat Fitur
            </div>
          </div>
        </div>

        <div>
          <FieldLabel
            label="Deskripsi Produk"
            hint="Tampil di Hero & katalog Produk"
          />
          <textarea
            rows={3}
            value={product.description}
            onChange={(e) => onUpdateProduct({ description: e.target.value })}
            className={textareaClass}
          />
        </div>
      </div>

      <div className="space-y-3 pt-6 border-t border-zinc-100">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400">
            3 Informasi Standar di Bawah Deskripsi
          </h4>
          <p className="text-xs text-zinc-500 mt-0.5">
            Label terkunci standar (Lisensi, Jenis Produk, Sektor). Isi nilai
            pada kolom sebelah kanan.
          </p>
        </div>

        <div className="space-y-2.5">
          {standardSpecs.map((spec) => (
            <div
              key={spec.label}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl bg-[#F7F7F5] border border-zinc-200/80 p-3"
            >
              <div className="sm:col-span-4 px-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-700">
                  {spec.label}
                </span>
              </div>
              <div className="sm:col-span-8">
                {spec.label === "Lisensi" ? (
                  <select
                    value={spec.value}
                    onChange={(e) =>
                      onUpdateStandardSpec("Lisensi", e.target.value)
                    }
                    className={inputClass}
                  >
                    {licenseTiers.map((tier) => (
                      <option key={tier.id} value={tier.licenseName}>
                        {tier.licenseName}
                      </option>
                    ))}
                  </select>
                ) : spec.label === "Jenis Produk" ? (
                  <select
                    value={spec.value}
                    onChange={(e) =>
                      onUpdateStandardSpec("Jenis Produk", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="SaaS">SaaS (Non-Customize)</option>
                    <option value="Customize SaaS">Customize SaaS</option>
                    <option value="Jual Lepas">Jual Lepas</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) =>
                      onUpdateStandardSpec("Sektor", e.target.value)
                    }
                    placeholder="Isi Sektor (mis. Pendidikan, Kesehatan, Ritel & F&B)..."
                    className={inputClass}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
