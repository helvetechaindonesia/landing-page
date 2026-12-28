import {
  DEFAULT_PRICING_PLANS,
  DEFAULT_PRODUCT_SECTORS,
  PRODUCT_LANDING_PRESETS,
} from "@/domain/product-presets";
import type {
  DigitalProduct,
  ProductLandingCMS,
  ProductPricingPlan,
  ProductTypeKind,
} from "@/domain/types";

export const STANDARD_SPEC_LABELS = [
  "Lisensi",
  "Jenis Produk",
  "Sektor",
] as const;

export type StandardSpecLabel = (typeof STANDARD_SPEC_LABELS)[number];

export function resolveProductType(product: DigitalProduct): ProductTypeKind {
  if (
    product.productType === "SaaS" ||
    product.productType === "Customize SaaS" ||
    product.productType === "Jual Lepas"
  ) {
    return product.productType;
  }
  const lic = (product.license || "").toLowerCase();
  if (lic.includes("jual lepas") || lic.includes("apex")) return "Jual Lepas";
  if (lic.includes("customize") || lic.includes("prime")) return "Customize SaaS";
  if (lic.includes("saas") || lic.includes("ordo")) return "SaaS";
  return "Customize SaaS";
}

export function resolveLicenseScheme(product: DigitalProduct): string {
  if (product.licenseScheme) return product.licenseScheme;
  const lic = (product.license || "").toLowerCase();
  if (lic.includes("ordo")) return "Ordo";
  if (lic.includes("apex")) return "Apex";
  return "Prime";
}

export function normalizeStandardSpecs(
  product: DigitalProduct
): { label: StandardSpecLabel; value: string }[] {
  const findVal = (keys: string[]) => {
    const found = (product.specs || []).find((s) =>
      keys.includes(s.label.trim().toLowerCase())
    );
    return found?.value?.trim() || "";
  };

  return [
    {
      label: "Lisensi",
      value: findVal(["lisensi"]) || resolveLicenseScheme(product),
    },
    {
      label: "Jenis Produk",
      value: findVal(["jenis produk", "tipe"]) || resolveProductType(product),
    },
    {
      label: "Sektor",
      value:
        findVal(["sektor"]) ||
        DEFAULT_PRODUCT_SECTORS[product.id.toLowerCase()] ||
        "Umum",
    },
  ];
}

export function shouldShowPricingTable(
  product: DigitalProduct,
  landing?: Partial<ProductLandingCMS>
): boolean {
  const type = resolveProductType(product);
  if (type === "SaaS") return true;
  if (type === "Jual Lepas") {
    return Boolean(
      landing?.showPricingTable ?? product.landingCms?.showPricingTable
    );
  }
  return false;
}

export function buildGenericPricingPlans(
  product: DigitalProduct
): ProductPricingPlan[] {
  const type = resolveProductType(product);
  const isOneTime = type === "Jual Lepas";
  return [
    {
      id: `${product.id}-standard`,
      name: isOneTime ? "Lisensi Standar" : "Paket Dasar",
      badge: isOneTime ? "Pembelian Putus" : "Mulai Cepat",
      price: isOneTime ? "Rp 25.000.000" : "Rp 750.000",
      period: isOneTime ? "sekali bayar" : "/ bulan",
      description: isOneTime
        ? `Serah terima sistem ${product.title} siap operasional untuk satu entitas bisnis.`
        : `Paket langganan ${product.title} siap pakai untuk tim operasional inti.`,
      features: [
        `Akses penuh modul inti ${product.title}`,
        "Dokumentasi & panduan penggunaan resmi",
        isOneTime
          ? "Hak guna komersial penuh milik klien"
          : "Pembaruan fitur & pemeliharaan berkala",
      ],
      highlighted: false,
      ctaLabel: `Pilih ${isOneTime ? "Lisensi Standar" : "Paket Dasar"}`,
    },
    {
      id: `${product.id}-pro`,
      name: isOneTime ? "Lisensi Enterprise" : "Paket Bisnis",
      badge: "Rekomendasi",
      price: isOneTime ? "Rp 45.000.000" : "Rp 1.950.000",
      period: isOneTime ? "sekali bayar" : "/ bulan",
      description: isOneTime
        ? `Serah terima penuh ${product.title} disertai pendampingan instalasi & pelatihan tim.`
        : `Kapasitas penuh ${product.title} untuk operasional multi-cabang dan tim bertumbuh.`,
      features: [
        "Seluruh fitur paket sebelumnya",
        "Pendampingan migrasi data & pelatihan tim",
        "Dukungan teknis prioritas sesuai SLA",
      ],
      highlighted: true,
      ctaLabel: `Pilih ${isOneTime ? "Lisensi Enterprise" : "Paket Bisnis"}`,
    },
  ];
}

export function resolveProductLandingProfile(
  product: DigitalProduct,
  legalName = "PT Helvetecha Digital Solusi"
): ProductLandingCMS {
  const key = product.id.toLowerCase();
  const preset = PRODUCT_LANDING_PRESETS[key];
  const resolvedType = resolveProductType(product);
  const resolvedScheme = resolveLicenseScheme(product);

  const isOrdo = resolvedScheme.toLowerCase() === "ordo";
  const isApex = resolvedScheme.toLowerCase() === "apex";
  const defaultPlans =
    DEFAULT_PRICING_PLANS[key] || buildGenericPricingPlans(product);

  const base: ProductLandingCMS = preset
    ? {
        ...preset,
        licenseId: isOrdo ? "ordo" : isApex ? "apex" : "prime",
        ctaSecondary: "Lihat Fitur",
        capabilitiesEyebrow: "Kapabilitas & Modul Inti",
        scenariosEyebrow: "Penerapan Nyata",
        showPricingTable: resolvedType === "SaaS",
        pricingEyebrow: "Skema Harga Transparan",
        pricingTitle: `Paket & Investasi ${product.title}`,
        pricingSubtitle:
          resolvedType === "Jual Lepas"
            ? `Skema pembelian putus (Apex · Jual Lepas) untuk ${product.title} tanpa ikatan langganan bulanan.`
            : `Pilih paket berlangganan ${resolvedScheme} yang paling sesuai dengan kapasitas operasional Anda.`,
        pricingPlans: defaultPlans,
        onboardingEyebrow: "Alur Memulai",
        onboardingTitle: `3 Tahap Implementasi ${product.title}`,
        closingHeadline: `Siap Menerapkan ${product.title} di Operasional Bisnis Anda?`,
        closingDescription: `Mulai sesi diskusi singkat bersama tim konsultan & engineer ${legalName} untuk melihat kecocokan ${product.title} dengan alur kerja Anda.`,
        waTemplate: `Halo Tim Helvetecha,\n\nSaya telah melihat halaman produk ${product.title} (${product.license}) dan ingin menjadwalkan diskusi / demo untuk kebutuhan bisnis kami.\n\nNama:\nBisnis / Instansi:\nKebutuhan Singkat:\n\nTerima kasih.`,
        emailSubject: `Diskusi & Demo Product Line ${product.title} — Helvetecha`,
        emailBody: `Halo Tim Helvetecha,\n\nSaya tertarik mempelajari lebih lanjut mengenai ${product.title} (${product.subtitle}) untuk mendukung operasional bisnis kami.\n\nNama:\nBisnis / Instansi:\nNomor WhatsApp:\nGambaran Kebutuhan:\n\nTerima kasih.`,
      }
    : {
        eyebrow: `${product.badge} · ${product.license}`,
        heroLead: product.subtitle,
        heroHighlight: `${product.title}.`,
        ctaPrimary: `Pesan ${product.title}`,
        ctaSecondary: "Lihat Fitur",
        licenseId: isOrdo ? "ordo" : isApex ? "apex" : "prime",
        licenseNote: `Tersedia dalam skema ${product.license} dengan standar rekayasa presisi ${legalName}.`,
        capabilitiesEyebrow: "Kapabilitas & Modul Inti",
        capabilitiesTitle: `Kapabilitas Utama ${product.title}`,
        capabilities: (product.features.length > 0
          ? product.features
          : ["Arsitektur Modern", "Performa Presisi", "Keamanan Data"]
        ).map((feat, idx) => ({
          code: String(idx + 1).padStart(2, "0"),
          title: feat,
          desc: `Dirancang terintegrasi pada lini ${product.title} untuk mendukung operasional bisnis secara optimal dan terukur.`,
        })),
        scenariosEyebrow: "Penerapan Nyata",
        scenariosTitle: `Penerapan ${product.title}`,
        scenarios: [
          {
            sector: "Operasional Bisnis",
            title: `Implementasi ${product.title} Berbasis Alur Kerja`,
            outcome: product.description,
          },
        ],
        showPricingTable: resolvedType === "SaaS",
        pricingEyebrow: "Skema Harga Transparan",
        pricingTitle: `Paket & Investasi ${product.title}`,
        pricingSubtitle:
          resolvedType === "Jual Lepas"
            ? `Skema pembelian putus (Jual Lepas) untuk ${product.title} tanpa ikatan langganan bulanan.`
            : `Pilih paket berlangganan ${resolvedScheme} yang paling sesuai dengan kapasitas operasional Anda.`,
        pricingPlans: defaultPlans,
        onboardingEyebrow: "Alur Memulai",
        onboardingTitle: `3 Tahap Implementasi ${product.title}`,
        onboardingSteps: [
          {
            step: "01",
            title: "Diskusi Kebutuhan",
            desc: "Memetakan kebutuhan operasional dan target bisnis Anda.",
          },
          {
            step: "02",
            title: "Konfigurasi Sistem",
            desc: `Menyiapkan ${product.title} sesuai skala dan skema lisensi pilihan.`,
          },
          {
            step: "03",
            title: "Rilis & Pendampingan",
            desc: "Implementasi terkendali disertai pelatihan untuk tim internal Anda.",
          },
        ],
        closingHeadline: `Siap Menerapkan ${product.title} di Operasional Bisnis Anda?`,
        closingDescription: `Mulai sesi diskusi singkat bersama tim konsultan & engineer ${legalName} untuk melihat kecocokan ${product.title} dengan alur kerja Anda.`,
        waTemplate: `Halo Tim Helvetecha,\n\nSaya telah melihat halaman produk ${product.title} (${product.license}) dan ingin menjadwalkan diskusi untuk kebutuhan bisnis kami.\n\nNama:\nBisnis / Instansi:\nKebutuhan Singkat:\n\nTerima kasih.`,
        emailSubject: `Diskusi & Demo Product Line ${product.title} — Helvetecha`,
        emailBody: `Halo Tim Helvetecha,\n\nSaya tertarik mempelajari lebih lanjut mengenai ${product.title} (${product.subtitle}) untuk mendukung operasional bisnis kami.\n\nNama:\nBisnis / Instansi:\nNomor WhatsApp:\nGambaran Kebutuhan:\n\nTerima kasih.`,
      };

  const override = product.landingCms;
  if (!override || Object.keys(override).length === 0) {
    return base;
  }

  return {
    ...base,
    ...override,
    showPricingTable:
      resolvedType === "SaaS"
        ? true
        : resolvedType === "Customize SaaS"
          ? false
          : Boolean(override.showPricingTable),
    capabilities:
      Array.isArray(override.capabilities) && override.capabilities.length > 0
        ? override.capabilities
        : base.capabilities,
    scenarios:
      Array.isArray(override.scenarios) && override.scenarios.length > 0
        ? override.scenarios
        : base.scenarios,
    pricingPlans:
      Array.isArray(override.pricingPlans) && override.pricingPlans.length > 0
        ? override.pricingPlans
        : base.pricingPlans,
    onboardingSteps:
      Array.isArray(override.onboardingSteps) &&
      override.onboardingSteps.length > 0
        ? override.onboardingSteps
        : base.onboardingSteps,
  };
}

export function buildProductSubdomainUrlFromHost(
  slug: string,
  protocol: string,
  host: string
): string {
  const [rawHostname, port] = host.split(":");
  const hostname = rawHostname.toLowerCase();
  const portSuffix = port ? `:${port}` : "";

  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    return `${protocol}//${slug}.localhost${portSuffix}`;
  }

  if (
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname) ||
    hostname.endsWith(".vercel.app")
  ) {
    return `/p/${slug}`;
  }

  const parts = hostname.split(".");
  const rootDomain = parts.length >= 3 ? parts.slice(1).join(".") : hostname;
  return `${protocol}//${slug}.${rootDomain}${portSuffix}`;
}

export function buildProductSubdomainUrl(slug: string): string {
  if (typeof window === "undefined") {
    return `/p/${slug}`;
  }
  return buildProductSubdomainUrlFromHost(
    slug,
    window.location.protocol,
    window.location.host
  );
}

export function buildMainSiteUrlFromHost(
  protocol: string,
  host: string
): string {
  const [rawHostname, port] = host.split(":");
  const hostname = rawHostname.toLowerCase();
  const portSuffix = port ? `:${port}` : "";

  if (hostname.endsWith(".localhost")) {
    return `${protocol}//localhost${portSuffix}`;
  }

  if (
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname) ||
    hostname === "localhost" ||
    hostname.endsWith(".vercel.app")
  ) {
    return "/";
  }

  const parts = hostname.split(".");
  if (parts.length >= 3) {
    return `${protocol}//${parts.slice(1).join(".")}${portSuffix}`;
  }

  return "/";
}

export function buildMainSiteUrl(): string {
  if (typeof window === "undefined") {
    return "/";
  }
  return buildMainSiteUrlFromHost(window.location.protocol, window.location.host);
}
