"use client";

import { useState } from "react";
import type { DigitalProduct, LicenseTier } from "@/domain/types";
import type { OfficeModuleProps } from "@/features/office/shared/types";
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
      image: "/images/banner_safron.webp",
      video: "/videos/safron.mp4",
      poster: "/images/proj_aura.webp",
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
    <div className="space-y-6">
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
  );
}
