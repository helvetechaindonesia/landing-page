"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  Film,
  Globe,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  DigitalProduct,
  LicenseTier,
  ProductTypeKind,
} from "@/domain/types";
import {
  resolveLicenseScheme,
  resolveProductType,
} from "@/services/product.service";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface ProductCatalogEditorProps {
  products: DigitalProduct[];
  tiers: LicenseTier[];
  selectedId: string;
  saving: boolean;
  onSelectId: (id: string) => void;
  onAddProduct: () => void;
  onUpdateProduct: (id: string, patch: Partial<DigitalProduct>) => void;
  onDeleteProduct: (id: string) => void;
  onSave: () => void;
  onOpenLandingEditor?: (productId: string) => void;
}

export default function ProductCatalogEditor({
  products,
  tiers,
  selectedId,
  saving,
  onSelectId,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onSave,
  onOpenLandingEditor,
}: ProductCatalogEditorProps) {
  const activeProduct =
    products.find((p) => p.id === selectedId) || products[0];

  return (
    <SectionCard
      title="Manajemen Product Line, Banner Device & Video 9:16"
      description="Kelola seluruh lini produk, gambar banner transparan, dan video vertikal stack card."
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddProduct}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-zinc-300 hover:border-emerald-600 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Produk</span>
          </button>
          <SaveButton onClick={onSave} saving={saving} />
        </div>
      }
    >
      <div className="flex flex-wrap gap-2">
        {products.map((p) => {
          const active = p.id === activeProduct?.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectId(p.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-zinc-900 text-white"
                  : "bg-[#F4F4F2] text-zinc-700 hover:bg-zinc-200/70"
              }`}
            >
              {p.title}
            </button>
          );
        })}
      </div>

      {activeProduct && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-2">
          <div className="xl:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-zinc-900">
                Detail &amp; Banner — {activeProduct.title}
              </h4>
              <div className="flex items-center gap-3">
                {onOpenLandingEditor && (
                  <button
                    type="button"
                    onClick={() => onOpenLandingEditor(activeProduct.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Edit Landing Page</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {products.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(activeProduct.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Produk</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <FieldLabel label="Nama Product Line" />
                <input
                  type="text"
                  value={activeProduct.title}
                  onChange={(e) =>
                    onUpdateProduct(activeProduct.id, { title: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel
                  label="Slug Subdomain"
                  hint={`${activeProduct.id}.helvetecha.tech`}
                />
                <input
                  type="text"
                  value={activeProduct.id}
                  onChange={(e) => {
                    const nextSlug = e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, "");
                    if (!nextSlug) return;
                    const isTaken = products.some(
                      (p) => p.id === nextSlug && p.id !== activeProduct.id
                    );
                    if (isTaken) return;
                    onUpdateProduct(activeProduct.id, { id: nextSlug });
                  }}
                  placeholder="mis. safron"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <FieldLabel label="Skema Lisensi" />
                <select
                  value={resolveLicenseScheme(activeProduct)}
                  onChange={(e) => {
                    const nextScheme = e.target.value;
                    const currentType = resolveProductType(activeProduct);
                    const licenseId =
                      nextScheme.toLowerCase() === "ordo"
                        ? "ordo"
                        : nextScheme.toLowerCase() === "apex"
                          ? "apex"
                          : "prime";
                    onUpdateProduct(activeProduct.id, {
                      licenseScheme: nextScheme,
                      license: `${nextScheme} (${currentType})`,
                      badge: `${currentType} · ${nextScheme}`,
                      landingCms: {
                        ...(activeProduct.landingCms || {}),
                        licenseId,
                      },
                    });
                  }}
                  className={inputClass}
                >
                  {tiers.map((tier) => (
                    <option key={tier.id} value={tier.licenseName}>
                      {tier.licenseName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel label="Jenis Produk" />
                <select
                  value={resolveProductType(activeProduct)}
                  onChange={(e) => {
                    const nextType = e.target.value as ProductTypeKind;
                    const currentScheme = resolveLicenseScheme(activeProduct);
                    onUpdateProduct(activeProduct.id, {
                      productType: nextType,
                      license: `${currentScheme} (${nextType})`,
                      badge: `${nextType} · ${currentScheme}`,
                      landingCms: {
                        ...(activeProduct.landingCms || {}),
                        showPricingTable:
                          nextType === "SaaS"
                            ? true
                            : nextType === "Customize SaaS"
                              ? false
                              : Boolean(
                                  activeProduct.landingCms?.showPricingTable
                                ),
                      },
                    });
                  }}
                  className={inputClass}
                >
                  <option value="SaaS">SaaS (Non-Customize)</option>
                  <option value="Customize SaaS">Customize SaaS</option>
                  <option value="Jual Lepas">Jual Lepas</option>
                </select>
              </div>
            </div>

            {(() => {
              const currentType = resolveProductType(activeProduct);
              const isPricingOn = Boolean(
                activeProduct.landingCms?.showPricingTable
              );

              if (currentType === "SaaS") {
                return (
                  <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-emerald-900">
                        Tabel Skema Harga Aktif Otomatis (SaaS Non-Customize)
                      </p>
                      <p className="text-[11px] text-emerald-800/80">
                        Landing page {activeProduct.title} otomatis menampilkan
                        tabel harga paket.
                      </p>
                    </div>
                    {onOpenLandingEditor && (
                      <button
                        type="button"
                        onClick={() => onOpenLandingEditor(activeProduct.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950 shrink-0 cursor-pointer"
                      >
                        <span>Atur Harga</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              }

              if (currentType === "Jual Lepas") {
                return (
                  <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/90 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-zinc-900">
                        Tampilkan Tabel Skema Harga di Landing Page
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Khusus produk Jual Lepas: aktifkan jika ingin memajang
                        harga jual lepas di halaman {activeProduct.title}.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isPricingOn}
                      onClick={() =>
                        onUpdateProduct(activeProduct.id, {
                          landingCms: {
                            ...(activeProduct.landingCms || {}),
                            showPricingTable: !isPricingOn,
                          },
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        isPricingOn ? "bg-emerald-600" : "bg-zinc-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          isPricingOn ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                );
              }

              return (
                <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 px-4 py-3">
                  <p className="text-xs font-semibold text-zinc-700">
                    Customize SaaS · Tanpa Tabel Harga Baku
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Landing page tidak menampilkan daftar harga tetap—rate card
                    disusun khusus pasca sesi konsultasi &amp; briefing.
                  </p>
                </div>
              );
            })()}

            <div>
              <FieldLabel label="Subjudul Produk" />
              <input
                type="text"
                value={activeProduct.subtitle}
                onChange={(e) =>
                  onUpdateProduct(activeProduct.id, {
                    subtitle: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel label="Keterangan Lengkap" />
              <textarea
                rows={4}
                value={activeProduct.description}
                onChange={(e) =>
                  onUpdateProduct(activeProduct.id, {
                    description: e.target.value,
                  })
                }
                className={textareaClass}
              />
            </div>

            <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-zinc-800">
                  <ImageIcon className="w-4 h-4 text-emerald-700" />
                  <span>Banner Device Mockup (Kiri)</span>
                </div>
                <FileUploadButton
                  accept="image/png,image/jpeg,image/webp"
                  label="Upload Banner"
                  onUploaded={(url) =>
                    onUpdateProduct(activeProduct.id, { image: url })
                  }
                />
              </div>
              <input
                type="text"
                value={activeProduct.image}
                onChange={(e) =>
                  onUpdateProduct(activeProduct.id, { image: e.target.value })
                }
                className={inputClass}
                placeholder="/images/banner_safron.webp"
              />
              <div className="relative w-full aspect-[16/9] rounded-xl bg-white border border-zinc-200/80 overflow-hidden">
                {activeProduct.image ? (
                  <Image
                    src={activeProduct.image}
                    alt={activeProduct.title}
                    fill
                    unoptimized={activeProduct.image.startsWith("/uploads/")}
                    className="object-contain p-3"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="xl:col-span-5 rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-zinc-800">
                  <Film className="w-4 h-4 text-emerald-700" />
                  <span>Video Stack Card (9:16 · 1080×1920)</span>
                </div>
                <FileUploadButton
                  accept="video/mp4,video/webm"
                  label="Upload MP4"
                  onUploaded={(url) =>
                    onUpdateProduct(activeProduct.id, {
                      video: url,
                      poster: "",
                    })
                  }
                />
              </div>
              <input
                type="text"
                value={activeProduct.video}
                onChange={(e) =>
                  onUpdateProduct(activeProduct.id, { video: e.target.value })
                }
                className={inputClass}
                placeholder="/videos/safron.mp4"
              />
            </div>

            <div className="mx-auto w-[210px] aspect-[9/16] rounded-[1.5rem] overflow-hidden bg-zinc-950 border border-zinc-300 shadow-lg">
              <video
                key={activeProduct.video}
                src={activeProduct.video}
                poster={activeProduct.poster || undefined}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-[11px] text-zinc-500 text-center">
              Preview real-time video vertikal tanpa teks pada stack card
              halaman Produk.
            </p>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
