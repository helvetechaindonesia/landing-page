import type { Metadata } from "next";
import { DEFAULT_PRODUCTS } from "@/domain/defaults";
import ProductLineLanding from "@/features/product-landing/components/ProductLineLanding";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import {
  SITE_BASE_URL,
  buildPageAlternates,
  buildProductCanonicalUrl,
  buildProductSubdomainJsonLd,
} from "@/services/seo.service";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const cms = await getCachedPublicSiteCMS();
    const slugs = Array.from(
      new Set([
        ...DEFAULT_PRODUCTS.map((p) => p.id.toLowerCase()),
        ...cms.products.map((p) => p.id.toLowerCase()),
      ])
    );
    return slugs.map((slug) => ({ slug }));
  } catch {
    return DEFAULT_PRODUCTS.map((p) => ({ slug: p.id.toLowerCase() }));
  }
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cms = await getCachedPublicSiteCMS();
  const normalized = slug.trim().toLowerCase();
  const product = cms.products.find((p) => p.id.toLowerCase() === normalized);

  if (!product) {
    return {
      title: "Lini Produk Tidak Ditemukan",
      robots: { index: false, follow: true },
    };
  }

  const canonicalUrl = buildProductCanonicalUrl(product.id);
  const title = `${product.title} — ${product.subtitle}`;
  const ogImage = product.image.startsWith("http")
    ? product.image
    : `${SITE_BASE_URL}${product.image}`;

  return {
    title,
    description: product.description,
    keywords: [
      product.title,
      product.subtitle,
      product.productType || "Sistem Digital Khusus",
      product.license,
      "Helvetecha Indonesia",
      cms.brand.legalName,
    ],
    alternates: buildPageAlternates(canonicalUrl),
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: "Helvetecha",
      title: `${title} | Helvetecha Indonesia`,
      description: product.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: `${product.title} — ${product.subtitle} oleh ${cms.brand.legalName}`,
        },
        {
          url: `${SITE_BASE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: "Helvetecha Indonesia",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Helvetecha Indonesia`,
      description: product.description,
      images: [ogImage],
    },
  };
}

export default async function ProductSubdomainPage({ params }: PageProps) {
  const [{ slug }, cms] = await Promise.all([params, getCachedPublicSiteCMS()]);
  const normalized = slug.trim().toLowerCase();
  const product = cms.products.find((p) => p.id.toLowerCase() === normalized);
  const jsonLd = product ? buildProductSubdomainJsonLd(product, cms) : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductLineLanding slug={slug} initialCms={cms} />
    </>
  );
}
