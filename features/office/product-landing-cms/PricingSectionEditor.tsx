"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import type {
  DigitalProduct,
  ProductLandingCMS,
  ProductPricingPlan,
  ProductTypeKind,
} from "@/domain/types";
import {
  FieldLabel,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface PricingSectionEditorProps {
  product: DigitalProduct;
  productType: ProductTypeKind;
  landing: ProductLandingCMS;
  onUpdateLanding: (patch: Partial<ProductLandingCMS>) => void;
}

function nextUniquePlanId(
  productId: string,
  plans: ProductPricingPlan[]
): string {
  const existing = new Set(plans.map((p) => p.id));
  let n = plans.length + 1;
  while (existing.has(`${productId}-plan-${n}`)) {
    n += 1;
  }
  return `${productId}-plan-${n}`;
}

export default function PricingSectionEditor({
  product,
  productType,
  landing,
  onUpdateLanding,
}: PricingSectionEditorProps) {
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  const addPricingPlan = () => {
    const newId = nextUniquePlanId(product.id, landing.pricingPlans);
    const isOneTime = productType === "Jual Lepas";
    const created: ProductPricingPlan = {
      id: newId,
      name: isOneTime ? "Paket Lisensi Baru" : "Paket Langganan Baru",
      badge: "",
      price: isOneTime ? "Rp 20.000.000" : "Rp 950.000",
      period: isOneTime ? "sekali bayar" : "/ bulan",
      description: "Penjelasan ringkas cakupan paket ini.",
      features: ["Fitur utama paket"],
      highlighted: false,
      ctaLabel: "Pesan Paket Ini",
    };
    onUpdateLanding({ pricingPlans: [...landing.pricingPlans, created] });
    setEditingPlanId(newId);
  };

  const updatePricingPlan = (
    planId: string,
    patch: Partial<ProductPricingPlan>
  ) => {
    onUpdateLanding({
      pricingPlans: landing.pricingPlans.map((pl) =>
        pl.id === planId ? { ...pl, ...patch } : pl
      ),
    });
  };

  const removePricingPlan = (planId: string) => {
    if (landing.pricingPlans.length <= 1) return;
    onUpdateLanding({
      pricingPlans: landing.pricingPlans.filter((pl) => pl.id !== planId),
    });
    if (editingPlanId === planId) setEditingPlanId(null);
  };

  return (
    <>
      {productType === "SaaS" ? (
        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 px-5 py-3.5">
          <p className="text-xs font-bold text-emerald-900">
            Tabel Skema Harga Aktif Otomatis (SaaS Non-Customize)
          </p>
          <p className="text-[11px] text-emerald-800/80 mt-0.5">
            Seluruh paket harga di bawah otomatis tampil pada bagian Harga di
            halaman {product.title}.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/90 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-zinc-900">
              Tampilkan Tabel Skema Harga di Halaman {product.title}
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">
              Khusus produk <strong>Jual Lepas</strong>: aktifkan untuk
              menampilkan daftar paket harga, atau nonaktifkan jika harga
              disampaikan langsung saat negosiasi.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={landing.showPricingTable}
            onClick={() =>
              onUpdateLanding({ showPricingTable: !landing.showPricingTable })
            }
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              landing.showPricingTable ? "bg-emerald-600" : "bg-zinc-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                landing.showPricingTable ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      )}

      {(productType === "SaaS" || landing.showPricingTable) && (
        <div className="space-y-6">
          <div>
            <FieldLabel label="Judul Bagian Skema Harga" />
            <input
              type="text"
              value={landing.pricingTitle}
              onChange={(e) =>
                onUpdateLanding({ pricingTitle: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel label="Keterangan Singkat Skema Harga" />
            <textarea
              rows={2}
              value={landing.pricingSubtitle}
              onChange={(e) =>
                onUpdateLanding({ pricingSubtitle: e.target.value })
              }
              className={textareaClass}
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-zinc-100">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-zinc-600">
                Daftar Paket Harga ({landing.pricingPlans.length})
              </p>
              <button
                type="button"
                onClick={addPricingPlan}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Paket Harga</span>
              </button>
            </div>

            <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
              {landing.pricingPlans.map((plan, idx) => {
                const isEditing = editingPlanId === plan.id;
                return (
                  <div key={plan.id}>
                    <div
                      className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isEditing ? "bg-[#F7F7F5]" : "hover:bg-[#FAFAF8]"
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <span className="font-mono text-xs font-bold text-emerald-700 pt-0.5 w-6 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-zinc-900">
                              {plan.name}
                            </p>
                            {plan.highlighted && (
                              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                                Unggulan
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            <span className="font-semibold text-zinc-800">
                              {plan.price}
                            </span>{" "}
                            {plan.period} · {plan.features.length} fitur
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 pl-9 sm:pl-0 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPlanId(isEditing ? null : plan.id)
                          }
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                            isEditing
                              ? "bg-zinc-900 text-white"
                              : "bg-[#F4F4F2] hover:bg-zinc-200/80 text-zinc-800"
                          }`}
                        >
                          {isEditing ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Selesai</span>
                            </>
                          ) : (
                            <>
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </>
                          )}
                        </button>
                        {landing.pricingPlans.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePricingPlan(plan.id)}
                            aria-label="Hapus paket"
                            className="p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <FieldLabel label="Nama Paket" />
                            <input
                              type="text"
                              value={plan.name}
                              onChange={(e) =>
                                updatePricingPlan(plan.id, {
                                  name: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <FieldLabel
                              label="Label Badge (Opsional)"
                              hint="Mis. Paling Populer"
                            />
                            <input
                              type="text"
                              value={plan.badge || ""}
                              onChange={(e) =>
                                updatePricingPlan(plan.id, {
                                  badge: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <FieldLabel label="Nominal Harga" />
                            <input
                              type="text"
                              value={plan.price}
                              onChange={(e) =>
                                updatePricingPlan(plan.id, {
                                  price: e.target.value,
                                })
                              }
                              placeholder="Rp 1.500.000"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <FieldLabel label="Satuan / Periode" />
                            <input
                              type="text"
                              value={plan.period}
                              onChange={(e) =>
                                updatePricingPlan(plan.id, {
                                  period: e.target.value,
                                })
                              }
                              placeholder="/ bulan atau sekali bayar"
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                          <div>
                            <FieldLabel label="Teks Tombol Paket" />
                            <input
                              type="text"
                              value={plan.ctaLabel}
                              onChange={(e) =>
                                updatePricingPlan(plan.id, {
                                  ctaLabel: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <label className="flex items-center justify-between gap-3 rounded-xl bg-white border border-zinc-200/90 px-4 py-3 cursor-pointer mt-5">
                            <span className="text-xs font-semibold text-zinc-800">
                              Tandai sebagai Paket Unggulan (Border Hijau)
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(plan.highlighted)}
                              onChange={(e) =>
                                updatePricingPlan(plan.id, {
                                  highlighted: e.target.checked,
                                })
                              }
                              className="w-4 h-4 accent-emerald-600 cursor-pointer"
                            />
                          </label>
                        </div>

                        <div>
                          <FieldLabel label="Deskripsi Paket" />
                          <textarea
                            rows={2}
                            value={plan.description}
                            onChange={(e) =>
                              updatePricingPlan(plan.id, {
                                description: e.target.value,
                              })
                            }
                            className={textareaClass}
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <FieldLabel label="Daftar Fitur Paket" />
                            <button
                              type="button"
                              onClick={() =>
                                updatePricingPlan(plan.id, {
                                  features: [...plan.features, ""],
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Tambah Fitur</span>
                            </button>
                          </div>
                          <div className="space-y-2">
                            {plan.features.map((feat, fIdx) => (
                              <div
                                key={`${plan.id}-f-${fIdx}`}
                                className="flex items-center gap-2"
                              >
                                <input
                                  type="text"
                                  value={feat}
                                  onChange={(e) =>
                                    updatePricingPlan(plan.id, {
                                      features: plan.features.map((item, j) =>
                                        j === fIdx ? e.target.value : item
                                      ),
                                    })
                                  }
                                  placeholder="Tulis fitur paket..."
                                  className={inputClass}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updatePricingPlan(plan.id, {
                                      features: plan.features.filter(
                                        (_, j) => j !== fIdx
                                      ),
                                    })
                                  }
                                  aria-label="Hapus fitur"
                                  className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:text-rose-600 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
