"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Film,
  Globe,
  Image as ImageIcon,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { SiteCMSData } from "@/lib/cms-types";
import type {
  DigitalProduct,
  LicenseTier,
  ProductTypeKind,
} from "@/lib/helvetecha-data";
import {
  resolveLicenseScheme,
  resolveProductType,
} from "@/lib/product-landing-content";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/components/office/OfficeUI";

interface ProductsModuleProps {
  cms: SiteCMSData;
  saving: boolean;
  onSave: (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => void;
  onOpenLandingEditor?: (productId: string) => void;
}

export function ProductsAndVideosModule({
  cms,
  saving,
  onSave,
  onOpenLandingEditor,
}: ProductsModuleProps) {
  const [products, setProducts] = useState<DigitalProduct[]>(cms.products);
  const [selectedId, setSelectedId] = useState<string>(
    cms.products[0]?.id || ""
  );
  const [tiers, setTiers] = useState<LicenseTier[]>(cms.licenseTiers);
  const [selectedTierId, setSelectedTierId] = useState<string>(
    cms.licenseTiers[0]?.id || ""
  );

  const activeProduct =
    products.find((p) => p.id === selectedId) || products[0];
  const activeTier =
    tiers.find((t) => t.id === selectedTierId) || tiers[0];

  const updateProduct = (id: string, patch: Partial<DigitalProduct>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const addProduct = () => {
    const num = products.length + 1;
    const newId = `product-${Date.now()}`;
    const created: DigitalProduct = {
      id: newId,
      index: `PL-0${num}`,
      badge: "Baru · Prime",
      license: "Prime (Customize SaaS)",
      licenseScheme: "Prime",
      productType: "Customize SaaS",
      title: "Product Line Baru",
      subtitle: "Deskripsi singkat fungsi produk",
      description:
        "Penjelasan lengkap keunggulan dan cara kerja product line baru ini.",
      price: "Pasca Konsultasi & Briefing",
      shortPrice: "Custom",
      image: "/images/banner_safron.png",
      video: "/videos/safron.mp4",
      poster: "/images/proj_aura.png",
      icon: "layers",
      features: ["Fitur Utama"],
      specs: [
        { label: "Lisensi", value: "Prime" },
        { label: "Jenis Produk", value: "Customize SaaS" },
        { label: "Sektor", value: "Lintas Industri" },
      ],
    };
    setProducts((prev) => [...prev, created]);
    setSelectedId(newId);
  };

  const deleteProduct = (id: string) => {
    if (products.length <= 1) return;
    const remaining = products.filter((p) => p.id !== id);
    setProducts(remaining);
    if (selectedId === id && remaining[0]) {
      setSelectedId(remaining[0].id);
    }
  };

  const updateTier = (id: string, patch: Partial<LicenseTier>) => {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const updateTierHighlight = (tierId: string, idx: number, value: string) => {
    setTiers((prev) =>
      prev.map((t) =>
        t.id === tierId
          ? {
              ...t,
              highlights: t.highlights.map((h, i) => (i === idx ? value : h)),
            }
          : t
      )
    );
  };

  const addTierHighlight = (tierId: string) => {
    setTiers((prev) =>
      prev.map((t) =>
        t.id === tierId
          ? { ...t, highlights: [...t.highlights, ""] }
          : t
      )
    );
  };

  const removeTierHighlight = (tierId: string, idx: number) => {
    setTiers((prev) =>
      prev.map((t) =>
        t.id === tierId
          ? { ...t, highlights: t.highlights.filter((_, i) => i !== idx) }
          : t
      )
    );
  };

  const handleSave = () => {
    const cleanedTiers = tiers.map((t) => ({
      ...t,
      highlights: t.highlights.map((h) => h.trim()).filter(Boolean),
    }));
    setTiers(cleanedTiers);
    onSave(
      { products, licenseTiers: cleanedTiers },
      {
        module: "Produk & Lisensi",
        summary: `Memperbarui ${products.length} Product Line, banner, video 9:16 & skema lisensi`,
      }
    );
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Manajemen Product Line, Banner Device & Video 9:16"
        description="Kelola seluruh lini produk, gambar banner transparan, dan video vertikal stack card."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-zinc-300 hover:border-emerald-600 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Produk</span>
            </button>
            <SaveButton onClick={handleSave} saving={saving} />
          </div>
        }
      >
        {/* Product Line Selector Strip */}
        <div className="flex flex-wrap gap-2">
          {products.map((p) => {
            const active = p.id === activeProduct?.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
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
            {/* Left 7 Cols: Copy & Banner */}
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
                      onClick={() => deleteProduct(activeProduct.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Produk</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <FieldLabel label="Nama Product Line" />
                  <input
                    type="text"
                    value={activeProduct.title}
                    onChange={(e) =>
                      updateProduct(activeProduct.id, { title: e.target.value })
                    }
                    className={inputClass}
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
                      updateProduct(activeProduct.id, {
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
                      updateProduct(activeProduct.id, {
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

              {/* Progressive Disclosure Status & Toggle for Pricing Table */}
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
                          Landing page {activeProduct.title} otomatis
                          menampilkan tabel harga paket.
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
                          Khusus produk Jual Lepas: aktifkan jika ingin
                          memajang harga jual lepas di halaman{" "}
                          {activeProduct.title}.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPricingOn}
                        onClick={() =>
                          updateProduct(activeProduct.id, {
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
                      Landing page tidak menampilkan daftar harga tetap—rate
                      card disusun khusus pasca sesi konsultasi &amp; briefing.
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
                    updateProduct(activeProduct.id, {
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
                    updateProduct(activeProduct.id, {
                      description: e.target.value,
                    })
                  }
                  className={textareaClass}
                />
              </div>

              {/* Banner Device Image Manager */}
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
                      updateProduct(activeProduct.id, { image: url })
                    }
                  />
                </div>
                <input
                  type="text"
                  value={activeProduct.image}
                  onChange={(e) =>
                    updateProduct(activeProduct.id, { image: e.target.value })
                  }
                  className={inputClass}
                  placeholder="/images/banner_safron.png"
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

            {/* Right 5 Cols: 9:16 Video Produk Manager */}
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
                      updateProduct(activeProduct.id, { video: url })
                    }
                  />
                </div>
                <input
                  type="text"
                  value={activeProduct.video}
                  onChange={(e) =>
                    updateProduct(activeProduct.id, { video: e.target.value })
                  }
                  className={inputClass}
                  placeholder="/videos/safron.mp4"
                />
              </div>

              <div className="mx-auto w-[210px] aspect-[9/16] rounded-[1.5rem] overflow-hidden bg-zinc-950 border border-zinc-300 shadow-lg">
                <video
                  key={activeProduct.video}
                  src={activeProduct.video}
                  poster={activeProduct.poster}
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

      {/* Skema Lisensi (Ordo, Prime, Apex) — Single Spacious Tabbed Editor */}
      <SectionCard
        title="Skema Produk & Lisensi"
        description="Pilih satu skema lisensi di bawah untuk mengubah detail dan poin keunggulannya dengan lega."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        {/* License Tier Tabs */}
        <div className="flex flex-wrap gap-2">
          {tiers.map((tier) => {
            const active = tier.id === activeTier?.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTierId(tier.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-900 text-white"
                    : "bg-[#F4F4F2] text-zinc-700 hover:bg-zinc-200/70"
                }`}
              >
                <span>{tier.licenseName}</span>
                <span
                  className={`font-mono text-[10px] ${
                    active ? "text-emerald-400" : "text-zinc-400"
                  }`}
                >
                  · {tier.productType}
                </span>
              </button>
            );
          })}
        </div>

        {activeTier && (
          <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <FieldLabel label="Nama Lisensi" />
                <input
                  type="text"
                  value={activeTier.licenseName}
                  onChange={(e) =>
                    updateTier(activeTier.id, { licenseName: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel label="Jenis Produk" />
                <input
                  type="text"
                  value={activeTier.productType}
                  onChange={(e) =>
                    updateTier(activeTier.id, { productType: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel label="Tagline Singkat" />
                <input
                  type="text"
                  value={activeTier.tagline}
                  onChange={(e) =>
                    updateTier(activeTier.id, { tagline: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <FieldLabel label="Deskripsi Skema" />
              <textarea
                rows={3}
                value={activeTier.description}
                onChange={(e) =>
                  updateTier(activeTier.id, { description: e.target.value })
                }
                className={textareaClass}
              />
            </div>

            {/* Individual Bullet Point Inputs (No cramped newline textarea) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <FieldLabel label="Poin Keunggulan" />
                <button
                  type="button"
                  onClick={() => addTierHighlight(activeTier.id)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Poin</span>
                </button>
              </div>

              <div className="space-y-2">
                {activeTier.highlights.map((item, idx) => (
                  <div
                    key={`${activeTier.id}-hl-${idx}`}
                    className="flex items-center gap-2"
                  >
                    <span className="font-mono text-[11px] text-zinc-400 w-5 text-right shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) =>
                        updateTierHighlight(activeTier.id, idx, e.target.value)
                      }
                      placeholder="Tulis poin keunggulan..."
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => removeTierHighlight(activeTier.id, idx)}
                      aria-label="Hapus poin"
                      className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
