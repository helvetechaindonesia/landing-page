"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Monitor, Pencil, X } from "lucide-react";
import type { DigitalProduct, LicenseTier } from "@/domain/types";
import {
  FieldLabel,
  SaveButton,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";
import type { OfficeModuleProps } from "@/features/office/shared/types";
import {
  buildProductSubdomainUrl,
  resolveLicenseScheme,
  resolveProductType,
} from "@/services/product.service";
import LicenseTiersEditor from "./LicenseTiersEditor";
import ProductCatalogEditor from "./ProductCatalogEditor";

interface ProductsWorkspaceProps extends OfficeModuleProps {
  onOpenLandingEditor?: (productId: string) => void;
}

export default function ProductsWorkspace({
  cms,
  saving,
  onSave,
  onOpenLandingEditor,
}: ProductsWorkspaceProps) {
  const [products, setProducts] = useState<DigitalProduct[]>(cms.products);
  const [selectedId, setSelectedId] = useState<string>(
    cms.products[0]?.id || ""
  );
  const [mobileEditingId, setMobileEditingId] = useState<string | null>(null);
  const [tiers, setTiers] = useState<LicenseTier[]>(cms.licenseTiers);

  const updateProduct = (id: string, patch: Partial<DigitalProduct>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
    if (patch.id && patch.id !== id && selectedId === id) {
      setSelectedId(patch.id);
    }
  };

  const addProduct = () => {
    const num = products.length + 1;
    const existingIds = new Set(products.map((p) => p.id));
    let suffix = num;
    while (existingIds.has(`product-${suffix}`)) {
      suffix += 1;
    }
    const newId = `product-${suffix}`;
    const created: DigitalProduct = {
      id: newId,
      index: `PL-${String(num).padStart(2, "0")}`,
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
    <>
      {/* MOBILE PWA FOCUSED VIEW: Clean Catalog Cards + Quick Copy Edit (Heavy Media/Layout Inputs Desktop-Only) */}
      <div className="lg:hidden space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900">
              Katalog Product Line
            </h2>
            <p className="text-xs text-zinc-500">
              {products.length} lini produk aktif
            </p>
          </div>
          {mobileEditingId && (
            <SaveButton
              onClick={() => {
                handleSave();
                setMobileEditingId(null);
              }}
              saving={saving}
              label="Simpan"
            />
          )}
        </div>

        <div className="space-y-3">
          {products.map((product) => {
            const isEditing = mobileEditingId === product.id;
            const scheme = resolveLicenseScheme(product);
            const type = resolveProductType(product);

            return (
              <article
                key={product.id}
                className="rounded-[1.5rem] bg-white border border-zinc-200/90 overflow-hidden shadow-xs"
              >
                <div className="p-4 flex items-center gap-3.5">
                  <div className="relative w-16 h-12 rounded-xl bg-[#F4F4F2] border border-zinc-200/80 overflow-hidden shrink-0">
                    <Image
                      src={product.image}
                      alt={product.title}
                      fill
                      unoptimized={product.image.startsWith("/uploads/")}
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-bold text-zinc-900 truncate">
                        {product.title}
                      </h3>
                      <span className="font-mono text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 shrink-0">
                        {scheme}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                      {type} · {product.id}.helvetecha.tech
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileEditingId(isEditing ? null : product.id)
                      }
                      aria-label={`Edit cepat ${product.title}`}
                      className={`p-2.5 rounded-full border transition-colors cursor-pointer ${
                        isEditing
                          ? "bg-zinc-900 border-zinc-900 text-white"
                          : "bg-[#F4F4F2] border-zinc-200 text-zinc-700"
                      }`}
                    >
                      {isEditing ? (
                        <X className="w-3.5 h-3.5" />
                      ) : (
                        <Pencil className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        window.open(
                          buildProductSubdomainUrl(product.id),
                          "_blank",
                          "noopener,noreferrer"
                        )
                      }
                      aria-label={`Buka halaman ${product.title}`}
                      className="p-2.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 cursor-pointer"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="px-4 pb-4 pt-3 border-t border-zinc-100 bg-[#F7F7F5] space-y-3">
                    <div>
                      <FieldLabel label="Nama Produk" />
                      <input
                        type="text"
                        value={product.title}
                        onChange={(e) =>
                          updateProduct(product.id, { title: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Subjudul Ringkas" />
                      <input
                        type="text"
                        value={product.subtitle}
                        onChange={(e) =>
                          updateProduct(product.id, {
                            subtitle: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Deskripsi Produk" />
                      <textarea
                        rows={3}
                        value={product.description}
                        onChange={(e) =>
                          updateProduct(product.id, {
                            description: e.target.value,
                          })
                        }
                        className={textareaClass}
                      />
                    </div>
                    <div className="flex justify-end pt-1">
                      <SaveButton
                        onClick={() => {
                          handleSave();
                          setMobileEditingId(null);
                        }}
                        saving={saving}
                        label="Simpan Perubahan"
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-zinc-200/80 px-4 py-3.5 flex items-start gap-3 text-xs text-zinc-500">
          <Monitor className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Tambah/hapus produk, upload banner &amp; video 9:16, pengaturan
            lisensi, dan CMS Landing Page penuh tersedia di tampilan Desktop.
          </p>
        </div>
      </div>

      {/* DESKTOP FULL STUDIO VIEW (100% Complete) */}
      <div className="hidden lg:block space-y-6">
        <ProductCatalogEditor
          products={products}
          tiers={tiers}
          selectedId={selectedId}
          saving={saving}
          onSelectId={setSelectedId}
          onAddProduct={addProduct}
          onUpdateProduct={updateProduct}
          onDeleteProduct={deleteProduct}
          onSave={handleSave}
          onOpenLandingEditor={onOpenLandingEditor}
        />

        <LicenseTiersEditor
          tiers={tiers}
          saving={saving}
          onChangeTiers={setTiers}
          onSave={handleSave}
        />
      </div>
    </>
  );
}
