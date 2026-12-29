import type { Metadata } from "next";
import type { DigitalProduct, SiteCMSData } from "@/domain/types";
import { normalizeWaNumber } from "./contact.service";

export const SITE_BASE_URL = `https://${(
  process.env.VERCEL_ROOT_DOMAIN || "helvetecha.tech"
)
  .trim()
  .toLowerCase()}`;

export const NATIONAL_SEO_KEYWORDS: string[] = [
  "Helvetecha",
  "PT Helvetecha Digital Solusi",
  "software house Indonesia",
  "jasa pembuatan sistem digital khusus",
  "konsultan sistem bisnis Indonesia",
  "custom ERP Indonesia",
  "customize SaaS Indonesia",
  "sistem manajemen pendidikan Anise",
  "aplikasi POS kasir Clove",
  "sistem klinik dan apotek Kardamom",
  "Safron business super tool",
  "undangan digital premium Cinnamon",
  "software engineering B2B Indonesia",
  "arsitektur sistem enterprise",
];

export function buildProductCanonicalUrl(slug: string): string {
  const clean = slug.trim().toLowerCase();
  const root = (process.env.VERCEL_ROOT_DOMAIN || "helvetecha.tech")
    .trim()
    .toLowerCase();
  return `https://${clean}.${root}`;
}

export function buildPageAlternates(canonicalUrl: string): Metadata["alternates"] {
  return {
    canonical: canonicalUrl,
    languages: {
      "id-ID": canonicalUrl,
      "x-default": canonicalUrl,
    },
  };
}

export function buildRootMetadata(cms: SiteCMSData): Metadata {
  const titleDefault =
    "Helvetecha Indonesia | Konsultan Sistem Bisnis & Pembuatan Sistem Digital Khusus";
  const description =
    cms.hero.subtitle ||
    "Setiap bisnis punya cara kerja yang unik. PT Helvetecha Digital Solusi merancang sistem digital khusus (Safron, Anise, Clove, Kardamom, Cinnamon) yang mengikuti alur operasional perusahaan Anda.";

  return {
    metadataBase: new URL(SITE_BASE_URL),
    applicationName: "Helvetecha",
    title: {
      default: titleDefault,
      template: "%s | Helvetecha Indonesia",
    },
    description,
    keywords: NATIONAL_SEO_KEYWORDS,
    authors: [{ name: cms.brand.legalName, url: SITE_BASE_URL }],
    creator: cms.brand.legalName,
    publisher: cms.brand.legalName,
    category: "Technology & Business Systems Engineering",
    classification: "B2B Software House & Business Systems Consultancy Indonesia",
    referrer: "strict-origin-when-cross-origin",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: buildPageAlternates(SITE_BASE_URL),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: SITE_BASE_URL,
      siteName: "Helvetecha",
      title: titleDefault,
      description,
      images: [
        {
          url: `${SITE_BASE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${cms.brand.legalName} — Konsultan Sistem Bisnis & Software Engineering Indonesia`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
      images: [`${SITE_BASE_URL}/opengraph-image`],
    },
    verification: {
      ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
        ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
        : {}),
    },
  };
}

export function buildOrganizationJsonLd(cms: SiteCMSData) {
  const waDigits = normalizeWaNumber(cms.brand.waNumber);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_BASE_URL}/#organization`,
    name: "Helvetecha",
    legalName: cms.brand.legalName,
    url: SITE_BASE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_BASE_URL}/icon`,
      width: 512,
      height: 512,
    },
    image: `${SITE_BASE_URL}/opengraph-image`,
    description: cms.about.intro,
    slogan: cms.brand.dnaTitle,
    email: `mailto:${cms.brand.emailAddress}`,
    telephone: `+${waDigits}`,
    areaServed: {
      "@type": "Country",
      name: "Indonesia",
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "ID",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: cms.brand.emailAddress,
        telephone: `+${waDigits}`,
        areaServed: "ID",
        availableLanguage: ["Indonesian", "English"],
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: cms.brand.emailAddress,
        areaServed: "ID",
        availableLanguage: ["Indonesian", "English"],
      },
    ],
  };
}

export function buildWebsiteJsonLd(cms: SiteCMSData) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_BASE_URL}/#website`,
    url: SITE_BASE_URL,
    name: "Helvetecha",
    alternateName: cms.brand.legalName,
    description: cms.hero.subtitle,
    inLanguage: "id-ID",
    publisher: {
      "@id": `${SITE_BASE_URL}/#organization`,
    },
  };
}

export function buildHomeProductCatalogJsonLd(cms: SiteCMSData) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_BASE_URL}/#product-lines`,
    name: "Lini Produk Resmi Helvetecha Indonesia",
    description:
      "Ekosistem perangkat lunak bisnis dan sistem digital khusus karya PT Helvetecha Digital Solusi.",
    numberOfItems: cms.products.length,
    itemListElement: cms.products.map((product, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: product.title,
      url: buildProductCanonicalUrl(product.id),
      item: {
        "@type": "SoftwareApplication",
        name: product.title,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description: product.description,
        url: buildProductCanonicalUrl(product.id),
        image: product.image.startsWith("http")
          ? product.image
          : `${SITE_BASE_URL}${product.image}`,
        provider: {
          "@id": `${SITE_BASE_URL}/#organization`,
        },
      },
    })),
  };
}

export function buildProductSubdomainJsonLd(
  product: DigitalProduct,
  _cms?: SiteCMSData
) {
  void _cms;
  const productUrl = buildProductCanonicalUrl(product.id);
  const imageUrl = product.image.startsWith("http")
    ? product.image
    : `${SITE_BASE_URL}${product.image}`;

  return [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "@id": `${productUrl}/#software`,
      name: `${product.title} — ${product.subtitle}`,
      alternateName: product.title,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Desktop, Mobile Browser",
      inLanguage: "id-ID",
      url: productUrl,
      image: imageUrl,
      description: product.description,
      featureList: product.features,
      provider: {
        "@id": `${SITE_BASE_URL}/#organization`,
      },
      offers: {
        "@type": "Offer",
        availability: "https://schema.org/InStock",
        priceCurrency: "IDR",
        price: "0",
        description: `${product.license} — ${product.price}`,
        url: productUrl,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Helvetecha",
          item: SITE_BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: product.title,
          item: productUrl,
        },
      ],
    },
  ];
}

export function buildBreadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
