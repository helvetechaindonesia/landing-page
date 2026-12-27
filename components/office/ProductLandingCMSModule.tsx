"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  DollarSign,
  Globe,
  Layers,
  LayoutTemplate,
  ListChecks,
  MessageSquare,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type { SiteCMSData } from "@/lib/cms-types";
import type {
  DigitalProduct,
  ProductLandingCMS,
  ProductPricingPlan,
  ProductTypeKind,
} from "@/lib/helvetecha-data";
import {
  buildProductSubdomainUrl,
  getProductLandingProfile,
  normalizeStandardSpecs,
  resolveLicenseScheme,
  resolveProductType,
} from "@/lib/product-landing-content";
import {
  FieldLabel,
  SaveButton,
  inputClass,
  textareaClass,
} from "@/components/office/OfficeUI";

type LandingSection =
  | "hero"
  | "capabilities"
  | "scenarios"
  | "pricing"
  | "licensing"
  | "closing";

interface SectionDef {
  id: LandingSection;
  label: string;
  hint: string;
  icon: typeof LayoutTemplate;
}

const ALL_SECTIONS: SectionDef[] = [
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

interface ProductLandingCMSModuleProps {
  cms: SiteCMSData;
  saving: boolean;
  initialProductId?: string;
  onSave: (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => void;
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

export function ProductLandingCMSModule({
  cms,
  saving,
  initialProductId,
  onSave,
}: ProductLandingCMSModuleProps) {
  const [products, setProducts] = useState<DigitalProduct[]>(cms.products);
  const [selectedId, setSelectedId] = useState<string>(
    initialProductId && cms.products.some((p) => p.id === initialProductId)
      ? initialProductId
      : cms.products[0]?.id || ""
  );
  const [section, setSection] = useState<LandingSection>("hero");
  const [isDirty, setIsDirty] = useState(false);

  const [editingCapIdx, setEditingCapIdx] = useState<number | null>(null);
  const [editingScIdx, setEditingScIdx] = useState<number | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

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

  const activeLanding: ProductLandingCMS = getProductLandingProfile(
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
    const merged: ProductLandingCMS = {
      ...activeLanding,
      ...patch,
    };
    updateActiveProduct({ landingCms: merged });
  };

  const updateStandardSpecValue = (
    targetLabel: "Lisensi" | "Jenis Produk" | "Sektor",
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
        landingCms: {
          ...activeLanding,
          licenseId,
        },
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

  const handleOpenLiveSubdomain = () => {
    window.open(
      buildProductSubdomainUrl(activeProduct.id),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleSelectProduct = (id: string) => {
    setSelectedId(id);
    setEditingCapIdx(null);
    setEditingScIdx(null);
    setEditingPlanId(null);
  };

  // --- Generic Array Reorder ---
  const moveItem = <T,>(arr: T[], from: number, to: number): T[] => {
    if (to < 0 || to >= arr.length) return arr;
    const copy = [...arr];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    return copy;
  };

  // --- Capabilities Helpers ---
  const addCapability = () => {
    const nextIdx = activeLanding.capabilities.length;
    updateLanding({
      capabilities: [
        ...activeLanding.capabilities,
        {
          code: String(nextIdx + 1).padStart(2, "0"),
          title: "Kapabilitas Baru",
          desc: "Penjelasan ringkas mengenai modul atau keunggulan ini.",
        },
      ],
    });
    setEditingCapIdx(nextIdx);
  };
  const updateCapability = (
    idx: number,
    patch: Partial<ProductLandingCMS["capabilities"][number]>
  ) => {
    updateLanding({
      capabilities: activeLanding.capabilities.map((c, i) =>
        i === idx ? { ...c, ...patch } : c
      ),
    });
  };
  const removeCapability = (idx: number) => {
    if (activeLanding.capabilities.length <= 1) return;
    updateLanding({
      capabilities: activeLanding.capabilities.filter((_, i) => i !== idx),
    });
    if (editingCapIdx === idx) setEditingCapIdx(null);
  };

  // --- Scenarios Helpers ---
  const addScenario = () => {
    const nextIdx = activeLanding.scenarios.length;
    updateLanding({
      scenarios: [
        ...activeLanding.scenarios,
        {
          sector: "Sektor Industri",
          title: "Judul Skenario Penerapan",
          outcome: "Dampak operasional yang diperoleh klien dari sistem ini.",
        },
      ],
    });
    setEditingScIdx(nextIdx);
  };
  const updateScenario = (
    idx: number,
    patch: Partial<ProductLandingCMS["scenarios"][number]>
  ) => {
    updateLanding({
      scenarios: activeLanding.scenarios.map((s, i) =>
        i === idx ? { ...s, ...patch } : s
      ),
    });
  };
  const removeScenario = (idx: number) => {
    if (activeLanding.scenarios.length <= 1) return;
    updateLanding({
      scenarios: activeLanding.scenarios.filter((_, i) => i !== idx),
    });
    if (editingScIdx === idx) setEditingScIdx(null);
  };

  // --- Pricing Plans Helpers ---
  const addPricingPlan = () => {
    const newId = nextUniquePlanId(
      activeProduct.id,
      activeLanding.pricingPlans
    );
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
    updateLanding({
      pricingPlans: [...activeLanding.pricingPlans, created],
    });
    setEditingPlanId(newId);
  };

  const updatePricingPlan = (
    planId: string,
    patch: Partial<ProductPricingPlan>
  ) => {
    updateLanding({
      pricingPlans: activeLanding.pricingPlans.map((pl) =>
        pl.id === planId ? { ...pl, ...patch } : pl
      ),
    });
  };

  const removePricingPlan = (planId: string) => {
    if (activeLanding.pricingPlans.length <= 1) return;
    updateLanding({
      pricingPlans: activeLanding.pricingPlans.filter((pl) => pl.id !== planId),
    });
    if (editingPlanId === planId) setEditingPlanId(null);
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
      {/* 1. CLEAN TOP WORKSPACE BAR — PRODUCT SWITCHER */}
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
                  onClick={() => handleSelectProduct(p.id)}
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
            onClick={handleOpenLiveSubdomain}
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

      {/* 2. SPLIT EXECUTIVE STUDIO WORKSPACE — LEFT FIXED (NO SCROLL), RIGHT INDEPENDENT SCROLL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-stretch lg:h-[calc(100dvh-15.5rem)] lg:min-h-[540px]">
        {/* LEFT 3 COLS — LOCKED / NON-SCROLLABLE VERTICAL SECTION OUTLINE */}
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

          {/* Compact Read-Only Visual Context Card */}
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

        {/* RIGHT 9 COLS — FIXED HEADER/FOOTER WITH INDEPENDENTLY SCROLLABLE BODY */}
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
            {/* ==================== 01. HERO & 3 INFORMASI STANDAR ==================== */}
            {effectiveSection === "hero" && (
              <>
                <div className="rounded-2xl studio-canvas-bg border border-zinc-200/80 p-6 space-y-3">
                  <p className="text-2xl sm:text-3xl tracking-[-0.03em] leading-tight">
                    <span className="font-medium text-zinc-700">
                      {activeLanding.heroLead}{" "}
                    </span>
                    <span className="font-extrabold text-emerald-600">
                      {activeLanding.heroHighlight}
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                    {activeProduct.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-semibold">
                      Pesan {activeProduct.title}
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
                        value={activeLanding.heroLead}
                        onChange={(e) =>
                          updateLanding({ heroLead: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Kata Sorotan (Hijau Emerald)" />
                      <input
                        type="text"
                        value={activeLanding.heroHighlight}
                        onChange={(e) =>
                          updateLanding({ heroHighlight: e.target.value })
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
                        Pesan {activeProduct.title}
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
                      value={activeProduct.description}
                      onChange={(e) =>
                        updateActiveProduct({ description: e.target.value })
                      }
                      className={textareaClass}
                    />
                  </div>
                </div>

                {/* Standardized 3 Info Cards — Fixed Labels (Lisensi, Jenis Produk, Sektor), Editable Values */}
                <div className="space-y-3 pt-6 border-t border-zinc-100">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400">
                      3 Informasi Standar di Bawah Deskripsi
                    </h4>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Label terkunci standar (Lisensi, Jenis Produk, Sektor).
                      Isi nilai pada kolom sebelah kanan.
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
                                updateStandardSpecValue(
                                  "Lisensi",
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            >
                              {cms.licenseTiers.map((tier) => (
                                <option key={tier.id} value={tier.licenseName}>
                                  {tier.licenseName}
                                </option>
                              ))}
                            </select>
                          ) : spec.label === "Jenis Produk" ? (
                            <select
                              value={spec.value}
                              onChange={(e) =>
                                updateStandardSpecValue(
                                  "Jenis Produk",
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            >
                              <option value="SaaS">
                                SaaS (Non-Customize)
                              </option>
                              <option value="Customize SaaS">
                                Customize SaaS
                              </option>
                              <option value="Jual Lepas">Jual Lepas</option>
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={spec.value}
                              onChange={(e) =>
                                updateStandardSpecValue(
                                  "Sektor",
                                  e.target.value
                                )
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
            )}

            {/* ==================== 02. KAPABILITAS INTI (NO EYEBROW INPUT) ==================== */}
            {effectiveSection === "capabilities" && (
              <>
                <div>
                  <FieldLabel label="Judul Utama Bagian Kapabilitas" />
                  <input
                    type="text"
                    value={activeLanding.capabilitiesTitle}
                    onChange={(e) =>
                      updateLanding({ capabilitiesTitle: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-zinc-600">
                      Daftar Kapabilitas ({activeLanding.capabilities.length})
                    </p>
                    <button
                      type="button"
                      onClick={addCapability}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Kapabilitas</span>
                    </button>
                  </div>

                  <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
                    {activeLanding.capabilities.map((cap, idx) => {
                      const isEditing = editingCapIdx === idx;
                      return (
                        <div key={`cap-${idx}`}>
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
                                <p className="text-sm font-bold text-zinc-900">
                                  {cap.title}
                                </p>
                                <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                                  {cap.desc}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 pl-9 sm:pl-0 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  updateLanding({
                                    capabilities: moveItem(
                                      activeLanding.capabilities,
                                      idx,
                                      idx - 1
                                    ),
                                  })
                                }
                                aria-label="Pindah ke atas"
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={
                                  idx === activeLanding.capabilities.length - 1
                                }
                                onClick={() =>
                                  updateLanding({
                                    capabilities: moveItem(
                                      activeLanding.capabilities,
                                      idx,
                                      idx + 1
                                    ),
                                  })
                                }
                                aria-label="Pindah ke bawah"
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingCapIdx(isEditing ? null : idx)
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
                              {activeLanding.capabilities.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeCapability(idx)}
                                  aria-label="Hapus kapabilitas"
                                  className="p-1.5 text-zinc-400 hover:text-rose-600 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          {isEditing && (
                            <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                              <div>
                                <FieldLabel label="Judul Kapabilitas / Modul" />
                                <input
                                  type="text"
                                  value={cap.title}
                                  onChange={(e) =>
                                    updateCapability(idx, {
                                      title: e.target.value,
                                    })
                                  }
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <FieldLabel label="Penjelasan Modul" />
                                <textarea
                                  rows={3}
                                  value={cap.desc}
                                  onChange={(e) =>
                                    updateCapability(idx, {
                                      desc: e.target.value,
                                    })
                                  }
                                  className={textareaClass}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* ==================== 03. SKENARIO INDUSTRI (NO EYEBROW INPUT) ==================== */}
            {effectiveSection === "scenarios" && (
              <>
                <div>
                  <FieldLabel label="Judul Utama Bagian Skenario" />
                  <input
                    type="text"
                    value={activeLanding.scenariosTitle}
                    onChange={(e) =>
                      updateLanding({ scenariosTitle: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-zinc-600">
                      Daftar Skenario Penerapan ({activeLanding.scenarios.length})
                    </p>
                    <button
                      type="button"
                      onClick={addScenario}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Skenario</span>
                    </button>
                  </div>

                  <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
                    {activeLanding.scenarios.map((sc, idx) => {
                      const isEditing = editingScIdx === idx;
                      return (
                        <div key={`sc-${idx}`}>
                          <div
                            className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              isEditing ? "bg-[#F7F7F5]" : "hover:bg-[#FAFAF8]"
                            }`}
                          >
                            <div className="flex items-start gap-3.5 min-w-0 flex-1">
                              <span className="font-mono text-xs font-semibold text-zinc-400 pt-0.5 w-6 shrink-0">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <div className="min-w-0 flex-1">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                                  {sc.sector}
                                </span>
                                <p className="text-sm font-bold text-zinc-900">
                                  {sc.title}
                                </p>
                                <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                                  {sc.outcome}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 pl-9 sm:pl-0 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  updateLanding({
                                    scenarios: moveItem(
                                      activeLanding.scenarios,
                                      idx,
                                      idx - 1
                                    ),
                                  })
                                }
                                aria-label="Pindah ke atas"
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={
                                  idx === activeLanding.scenarios.length - 1
                                }
                                onClick={() =>
                                  updateLanding({
                                    scenarios: moveItem(
                                      activeLanding.scenarios,
                                      idx,
                                      idx + 1
                                    ),
                                  })
                                }
                                aria-label="Pindah ke bawah"
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingScIdx(isEditing ? null : idx)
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
                              {activeLanding.scenarios.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeScenario(idx)}
                                  aria-label="Hapus skenario"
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
                                  <FieldLabel label="Sektor / Segmen Usaha" />
                                  <input
                                    type="text"
                                    value={sc.sector}
                                    onChange={(e) =>
                                      updateScenario(idx, {
                                        sector: e.target.value,
                                      })
                                    }
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <FieldLabel label="Judul Skenario" />
                                  <input
                                    type="text"
                                    value={sc.title}
                                    onChange={(e) =>
                                      updateScenario(idx, {
                                        title: e.target.value,
                                      })
                                    }
                                    className={inputClass}
                                  />
                                </div>
                              </div>
                              <div>
                                <FieldLabel label="Hasil / Dampak Operasional" />
                                <textarea
                                  rows={3}
                                  value={sc.outcome}
                                  onChange={(e) =>
                                    updateScenario(idx, {
                                      outcome: e.target.value,
                                    })
                                  }
                                  className={textareaClass}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* ==================== 04. SKEMA HARGA (PROGRESSIVE DISCLOSURE) ==================== */}
            {effectiveSection === "pricing" && supportsPricingSection && (
              <>
                {productType === "SaaS" ? (
                  <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 px-5 py-3.5">
                    <p className="text-xs font-bold text-emerald-900">
                      Tabel Skema Harga Aktif Otomatis (SaaS Non-Customize)
                    </p>
                    <p className="text-[11px] text-emerald-800/80 mt-0.5">
                      Seluruh paket harga di bawah otomatis tampil pada bagian
                      Harga di halaman {activeProduct.title}.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/90 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-zinc-900">
                        Tampilkan Tabel Skema Harga di Halaman{" "}
                        {activeProduct.title}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Khusus produk <strong>Jual Lepas</strong>: aktifkan
                        untuk menampilkan daftar paket harga, atau nonaktifkan
                        jika harga disampaikan langsung saat negosiasi.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={activeLanding.showPricingTable}
                      onClick={() =>
                        updateLanding({
                          showPricingTable: !activeLanding.showPricingTable,
                        })
                      }
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        activeLanding.showPricingTable
                          ? "bg-emerald-600"
                          : "bg-zinc-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                          activeLanding.showPricingTable
                            ? "translate-x-6"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                )}

                {(productType === "SaaS" || activeLanding.showPricingTable) && (
                  <div className="space-y-6">
                    <div>
                      <FieldLabel label="Judul Bagian Skema Harga" />
                      <input
                        type="text"
                        value={activeLanding.pricingTitle}
                        onChange={(e) =>
                          updateLanding({ pricingTitle: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <FieldLabel label="Keterangan Singkat Skema Harga" />
                      <textarea
                        rows={2}
                        value={activeLanding.pricingSubtitle}
                        onChange={(e) =>
                          updateLanding({ pricingSubtitle: e.target.value })
                        }
                        className={textareaClass}
                      />
                    </div>

                    <div className="space-y-3 pt-2 border-t border-zinc-100">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-zinc-600">
                          Daftar Paket Harga ({activeLanding.pricingPlans.length})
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
                        {activeLanding.pricingPlans.map((plan, idx) => {
                          const isEditing = editingPlanId === plan.id;
                          return (
                            <div key={plan.id}>
                              <div
                                className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                  isEditing
                                    ? "bg-[#F7F7F5]"
                                    : "hover:bg-[#FAFAF8]"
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
                                      {plan.period} · {plan.features.length}{" "}
                                      fitur
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 pl-9 sm:pl-0 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingPlanId(
                                        isEditing ? null : plan.id
                                      )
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
                                  {activeLanding.pricingPlans.length > 1 && (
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
                                        Tandai sebagai Paket Unggulan (Border
                                        Hijau)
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
                                                features: plan.features.map(
                                                  (item, j) =>
                                                    j === fIdx
                                                      ? e.target.value
                                                      : item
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
            )}

            {/* ==================== 05. SKEMA LISENSI (SPLIT DROPDOWNS + CUSTOM LICENSE CARD TITLE) ==================== */}
            {effectiveSection === "licensing" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel label="Skema Lisensi" />
                    <select
                      value={standardSpecs[0]?.value || "Prime"}
                      onChange={(e) =>
                        updateStandardSpecValue("Lisensi", e.target.value)
                      }
                      className={inputClass}
                    >
                      {cms.licenseTiers.map((tier) => (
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
                        updateStandardSpecValue("Jenis Produk", e.target.value)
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
                    value={activeLanding.licenseTitle ?? matchedTier?.tagline ?? ""}
                    onChange={(e) =>
                      updateLanding({ licenseTitle: e.target.value })
                    }
                    placeholder={
                      matchedTier?.tagline || "Judul Kartu Lisensi..."
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <FieldLabel label="Catatan Penjelasan Lisensi / Rate Card" />
                  <textarea
                    rows={4}
                    value={activeLanding.licenseNote}
                    onChange={(e) =>
                      updateLanding({ licenseNote: e.target.value })
                    }
                    className={textareaClass}
                  />
                </div>
              </div>
            )}

            {/* ==================== 06. PENUTUP & KONTAK ==================== */}
            {effectiveSection === "closing" && (
              <>
                <div className="rounded-2xl bg-zinc-900 p-6 text-white space-y-2">
                  <p className="text-xl font-bold tracking-tight">
                    {activeLanding.closingHeadline}
                  </p>
                  <p className="text-xs text-zinc-300 leading-relaxed max-w-2xl">
                    {activeLanding.closingDescription}
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <FieldLabel label="Judul Banner Penutup" />
                    <input
                      type="text"
                      value={activeLanding.closingHeadline}
                      onChange={(e) =>
                        updateLanding({ closingHeadline: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <FieldLabel label="Deskripsi Banner Penutup" />
                    <textarea
                      rows={2}
                      value={activeLanding.closingDescription}
                      onChange={(e) =>
                        updateLanding({ closingDescription: e.target.value })
                      }
                      className={textareaClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
                  <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
                    <h4 className="text-xs font-bold text-zinc-900">
                      Template Pesan WhatsApp ({activeProduct.title})
                    </h4>
                    <textarea
                      rows={7}
                      value={activeLanding.waTemplate}
                      onChange={(e) =>
                        updateLanding({ waTemplate: e.target.value })
                      }
                      className={textareaClass}
                    />
                  </div>

                  <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-5 space-y-3">
                    <h4 className="text-xs font-bold text-zinc-900">
                      Template Email Gmail ({activeProduct.title})
                    </h4>
                    <div>
                      <FieldLabel label="Subjek Email" />
                      <input
                        type="text"
                        value={activeLanding.emailSubject}
                        onChange={(e) =>
                          updateLanding({ emailSubject: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Isi Email" />
                      <textarea
                        rows={4}
                        value={activeLanding.emailBody}
                        onChange={(e) =>
                          updateLanding({ emailBody: e.target.value })
                        }
                        className={textareaClass}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Bottom Stepper & Save Bar (Always Pinned) */}
          <div className="shrink-0 px-6 sm:px-8 py-4 bg-[#FAFAF8] border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-3">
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

            <SaveButton
              onClick={handleSave}
              saving={saving}
              label={`Simpan ${activeProduct.title}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
