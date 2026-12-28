"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  DollarSign,
  Globe,
  Layers,
  LayoutTemplate,
  ListChecks,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import type {
  DigitalProduct,
  ProductLandingCMS,
  ProductTypeKind,
} from "@/domain/types";
import {
  buildProductSubdomainUrl,
  normalizeStandardSpecs,
  resolveLicenseScheme,
  resolveProductLandingProfile,
  resolveProductType,
  type StandardSpecLabel,
} from "@/services/product.service";
import { SaveButton } from "@/features/office/shared/OfficeUI";
import type { OfficeModuleProps } from "@/features/office/shared/types";
import CapabilitiesSectionEditor from "./CapabilitiesSectionEditor";
import ClosingContactSectionEditor from "./ClosingContactSectionEditor";
import HeroSpecsSectionEditor from "./HeroSpecsSectionEditor";
import LicensingSectionEditor from "./LicensingSectionEditor";
import PricingSectionEditor from "./PricingSectionEditor";
import ScenariosSectionEditor from "./ScenariosSectionEditor";

type LandingSection =
  | "hero"
  | "capabilities"
  | "scenarios"
  | "pricing"
  | "licensing"
  | "closing";

const ALL_SECTIONS: {
  id: LandingSection;
  label: string;
  hint: string;
  icon: typeof LayoutTemplate;
}[] = [
  {
    id: "hero",
    label: "Hero & Informasi",
    hint: "Judul utama, deskripsi & 3 info standar",
    icon: LayoutTemplate,
  },
  {
    id: "capabilities",
    label: "Kapabilitas Inti",
    hint: "Daftar modul dan keunggulan produk",
    icon: Layers,
  },
  {
    id: "scenarios",
    label: "Skenario Industri",
    hint: "Contoh penerapan nyata di bisnis klien",
    icon: ListChecks,
  },
  {
    id: "pricing",
    label: "Skema Harga",
    hint: "Tabel paket harga di landing page",
    icon: DollarSign,
  },
  {
    id: "licensing",
    label: "Skema Lisensi",
    hint: "Lisensi terhubung & catatan rate card",
    icon: ShieldCheck,
  },
  {
    id: "closing",
    label: "Penutup & Kontak",
    hint: "Banner ajakan, template WA & Email",
    icon: MessageSquare,
  },
];

interface ProductLandingCMSWorkspaceProps extends OfficeModuleProps {
  initialProductId?: string;
}

export default function ProductLandingCMSWorkspace({
  cms,
  saving,
  initialProductId,
  onSave,
}: ProductLandingCMSWorkspaceProps) {
  const [products, setProducts] = useState<DigitalProduct[]>(cms.products);
  const [selectedId, setSelectedId] = useState<string>(
    initialProductId && cms.products.some((p) => p.id === initialProductId)
      ? initialProductId
      : cms.products[0]?.id || ""
  );
  const [section, setSection] = useState<LandingSection>("hero");
  const [isDirty, setIsDirty] = useState(false);

  const activeProduct =
    products.find((p) => p.id === selectedId) || products[0];

  if (!activeProduct) return null;

  const productType = resolveProductType(activeProduct);
  const supportsPricingSection =
    productType === "SaaS" || productType === "Jual Lepas";

  const visibleSections = ALL_SECTIONS.filter(
    (s) => s.id !== "pricing" || supportsPricingSection
  );

  const effectiveSection: LandingSection =
    section === "pricing" && !supportsPricingSection ? "hero" : section;

  const activeLanding = resolveProductLandingProfile(
    activeProduct,
    cms.brand.legalName
  );
  const standardSpecs = normalizeStandardSpecs(activeProduct);
  const matchedTier =
    cms.licenseTiers.find((t) => t.id === activeLanding.licenseId) ||
    cms.licenseTiers[0];

  const sectionIndex = visibleSections.findIndex(
    (s) => s.id === effectiveSection
  );
  const currentSectionMeta = visibleSections[sectionIndex] || visibleSections[0];

  const updateActiveProduct = (patch: Partial<DigitalProduct>) => {
    setIsDirty(true);
    setProducts((prev) =>
      prev.map((p) => (p.id === activeProduct.id ? { ...p, ...patch } : p))
    );
  };

  const updateLanding = (patch: Partial<ProductLandingCMS>) => {
    updateActiveProduct({ landingCms: { ...activeLanding, ...patch } });
  };

  const updateStandardSpecValue = (
    targetLabel: StandardSpecLabel,
    value: string
  ) => {
    const updatedSpecs = standardSpecs.map((spec) =>
      spec.label === targetLabel ? { ...spec, value } : spec
    );

    if (targetLabel === "Lisensi") {
      const currentType = resolveProductType(activeProduct);
      const licenseId =
        value.toLowerCase() === "ordo"
          ? "ordo"
          : value.toLowerCase() === "apex"
            ? "apex"
            : "prime";
      updateActiveProduct({
        specs: updatedSpecs,
        licenseScheme: value,
        license: `${value} (${currentType})`,
        badge: `${currentType} · ${value}`,
        landingCms: { ...activeLanding, licenseId },
      });
      return;
    }

    if (targetLabel === "Jenis Produk") {
      const nextType = value as ProductTypeKind;
      const currentScheme = resolveLicenseScheme(activeProduct);
      updateActiveProduct({
        specs: updatedSpecs,
        productType: nextType,
        license: `${currentScheme} (${nextType})`,
        badge: `${nextType} · ${currentScheme}`,
        landingCms: {
          ...activeLanding,
          showPricingTable:
            nextType === "SaaS"
              ? true
              : nextType === "Customize SaaS"
                ? false
                : Boolean(activeLanding.showPricingTable),
        },
      });
      return;
    }

    updateActiveProduct({ specs: updatedSpecs });
  };

  const handleSave = () => {
    const nextProducts = products.map((p) =>
      p.id === activeProduct.id
        ? {
            ...p,
            specs: normalizeStandardSpecs(p),
            landingCms: {
              ...activeLanding,
              ctaPrimary: `Pesan ${p.title}`,
              ctaSecondary: "Lihat Fitur",
              showPricingTable:
                productType === "SaaS"
                  ? true
                  : productType === "Customize SaaS"
                    ? false
                    : Boolean(activeLanding.showPricingTable),
              capabilities: activeLanding.capabilities.map((c, idx) => ({
                ...c,
                code: String(idx + 1).padStart(2, "0"),
              })),
              pricingPlans: activeLanding.pricingPlans.map((plan) => ({
                ...plan,
                features: plan.features.map((f) => f.trim()).filter(Boolean),
              })),
            },
          }
        : p
    );
    setProducts(nextProducts);
    setIsDirty(false);
    onSave(
      { products: nextProducts },
      {
        module: `Halaman Produk (${activeProduct.title})`,
        summary: `Memperbarui konten landing page ${activeProduct.title}`,
      }
    );
  };

  const getSectionBadge = (id: LandingSection): string | null => {
    if (id === "capabilities") return String(activeLanding.capabilities.length);
    if (id === "scenarios") return String(activeLanding.scenarios.length);
    if (id === "pricing") {
      if (productType === "SaaS") return "Auto";
      return activeLanding.showPricingTable ? "ON" : "OFF";
    }
    return null;
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-4 sm:px-6 shadow-[0_8px_24px_-16px_rgba(24,24,27,0.08)] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
              Pilih Produk yang Diedit
            </span>
            {isDirty && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Belum disimpan
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {products.map((p) => {
              const active = p.id === activeProduct.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-zinc-900 text-white"
                      : "bg-[#F4F4F2] text-zinc-700 hover:bg-zinc-200/80"
                  }`}
                >
                  {p.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              window.open(
                buildProductSubdomainUrl(activeProduct.id),
                "_blank",
                "noopener,noreferrer"
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F7F7F5] hover:bg-white border border-zinc-200 hover:border-zinc-900 text-xs font-semibold text-zinc-800 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-700" />
            <span>Lihat Halaman {activeProduct.title}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <SaveButton
            onClick={handleSave}
            saving={saving}
            label={`Simpan ${activeProduct.title}`}
          />
        </div>
      </div>

      {/* Fixed Non-Scrollable Left Outline + Independently Scrollable Right Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-stretch lg:h-[calc(100dvh-15.5rem)] lg:min-h-[540px]">
        <aside className="lg:col-span-3 lg:h-full lg:overflow-hidden flex flex-col justify-between gap-4">
          <nav
            aria-label="Bagian halaman produk"
            className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-2.5 space-y-1 shadow-[0_8px_24px_-16px_rgba(24,24,27,0.06)] shrink-0"
          >
            <p className="px-3 pt-1 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
              Struktur Halaman {activeProduct.title}
            </p>
            {visibleSections.map((item) => {
              const Icon = item.icon;
              const active = effectiveSection === item.id;
              const badge = getSectionBadge(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-700 hover:bg-[#F4F4F2]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      active ? "text-emerald-400" : "text-zinc-400"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">
                        {item.label}
                      </span>
                      {badge !== null && (
                        <span
                          className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md shrink-0 ${
                            active
                              ? "bg-zinc-800 text-emerald-400"
                              : "bg-[#F4F4F2] text-zinc-500"
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 leading-snug line-clamp-1 ${
                        active ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      {item.hint}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex flex-col rounded-[1.5rem] bg-white border border-zinc-200/90 p-3.5 gap-2.5 shrink-0">
            <div className="relative h-28 w-full rounded-xl bg-[#F4F4F2] border border-zinc-200/70 overflow-hidden">
              {activeProduct.image ? (
                <Image
                  src={activeProduct.image}
                  alt={activeProduct.title}
                  fill
                  unoptimized={activeProduct.image.startsWith("/uploads/")}
                  className="object-contain p-2"
                />
              ) : null}
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-900">
                {activeProduct.title}
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                Banner &amp; video mengikuti data dari menu{" "}
                <span className="text-zinc-600 font-medium">
                  Produk &amp; Lisensi
                </span>
                .
              </p>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9 lg:h-full rounded-[1.5rem] bg-white border border-zinc-200/90 shadow-[0_8px_24px_-16px_rgba(24,24,27,0.08)] overflow-hidden flex flex-col">
          <div className="px-6 sm:px-8 py-4 border-b border-zinc-100 shrink-0">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Bagian {String(sectionIndex + 1).padStart(2, "0")} ·{" "}
              {activeProduct.title}
            </span>
            <h3 className="text-lg font-bold tracking-[-0.02em] text-zinc-900 mt-0.5">
              {currentSectionMeta.label}
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              {currentSectionMeta.hint}
            </p>
          </div>

          <div className="flex-1 lg:overflow-y-auto editorial-scroll p-6 sm:p-8 space-y-7">
            {effectiveSection === "hero" && (
              <HeroSpecsSectionEditor
                product={activeProduct}
                landing={activeLanding}
                standardSpecs={standardSpecs}
                licenseTiers={cms.licenseTiers}
                onUpdateProduct={updateActiveProduct}
                onUpdateLanding={updateLanding}
                onUpdateStandardSpec={updateStandardSpecValue}
              />
            )}

            {effectiveSection === "capabilities" && (
              <CapabilitiesSectionEditor
                key={activeProduct.id}
                landing={activeLanding}
                onUpdateLanding={updateLanding}
              />
            )}

            {effectiveSection === "scenarios" && (
              <ScenariosSectionEditor
                key={activeProduct.id}
                landing={activeLanding}
                onUpdateLanding={updateLanding}
              />
            )}

            {effectiveSection === "pricing" && supportsPricingSection && (
              <PricingSectionEditor
                key={activeProduct.id}
                product={activeProduct}
                productType={productType}
                landing={activeLanding}
                onUpdateLanding={updateLanding}
              />
            )}

            {effectiveSection === "licensing" && (
              <LicensingSectionEditor
                landing={activeLanding}
                productType={productType}
                standardSpecs={standardSpecs}
                licenseTiers={cms.licenseTiers}
                matchedTier={matchedTier}
                onUpdateStandardSpec={updateStandardSpecValue}
                onUpdateLanding={updateLanding}
              />
            )}

            {effectiveSection === "closing" && (
              <ClosingContactSectionEditor
                productTitle={activeProduct.title}
                landing={activeLanding}
                onUpdateLanding={updateLanding}
              />
            )}
          </div>

          <div className="shrink-0 px-6 sm:px-8 py-4 bg-[#FAFAF8] border-t border-zinc-200/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={sectionIndex <= 0}
                onClick={() => setSection(visibleSections[sectionIndex - 1].id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-zinc-900 disabled:opacity-40 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                disabled={sectionIndex >= visibleSections.length - 1}
                onClick={() => setSection(visibleSections[sectionIndex + 1].id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-zinc-900 disabled:opacity-40 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
              >
                <span>Berikutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="font-mono text-[11px] text-zinc-400">
              {String(sectionIndex + 1).padStart(2, "0")} /{" "}
              {String(visibleSections.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
