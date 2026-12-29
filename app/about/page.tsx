import type { Metadata } from "next";
import AboutSheet from "@/features/landing/components/AboutSheet";
import PublicPageShell from "@/features/legal/components/PublicPageShell";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import {
  SITE_BASE_URL,
  buildBreadcrumbJsonLd,
  buildPageAlternates,
} from "@/services/seo.service";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCachedPublicSiteCMS();
  const canonicalUrl = `${SITE_BASE_URL}/about`;
  return {
    title: `Tentang Kami — ${cms.brand.legalName}`,
    description: cms.about.intro,
    alternates: buildPageAlternates(canonicalUrl),
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: "Helvetecha",
      title: `Tentang ${cms.brand.legalName} | Helvetecha Indonesia`,
      description: cms.about.intro,
      images: [`${SITE_BASE_URL}/opengraph-image`],
    },
  };
}

export default async function AboutPage() {
  const cms = await getCachedPublicSiteCMS();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      url: `${SITE_BASE_URL}/about`,
      name: `Tentang ${cms.brand.legalName}`,
      description: cms.about.intro,
      inLanguage: "id-ID",
      mainEntity: { "@id": `${SITE_BASE_URL}/#organization` },
    },
    buildBreadcrumbJsonLd([
      { name: "Beranda", url: SITE_BASE_URL },
      { name: "Tentang Kami", url: `${SITE_BASE_URL}/about` },
    ]),
  ];

  return (
    <PublicPageShell maxWidthClass="max-w-6xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AboutSheet initialCms={cms} />
    </PublicPageShell>
  );
}
