import type { Metadata } from "next";
import PublicPageShell from "@/features/legal/components/PublicPageShell";
import TermsOfServiceView from "@/features/legal/components/TermsOfServiceView";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import {
  SITE_BASE_URL,
  buildBreadcrumbJsonLd,
  buildPageAlternates,
} from "@/services/seo.service";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCachedPublicSiteCMS();
  const canonicalUrl = `${SITE_BASE_URL}/terms`;
  return {
    title: "Syarat & Ketentuan Layanan",
    description: cms.legalDocs.termsDeclaration,
    alternates: buildPageAlternates(canonicalUrl),
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: "Helvetecha",
      title: `Syarat & Ketentuan — ${cms.brand.legalName}`,
      description: cms.legalDocs.termsDeclaration,
      images: [`${SITE_BASE_URL}/opengraph-image`],
    },
  };
}

export default async function TermsPage() {
  const cms = await getCachedPublicSiteCMS();
  const jsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda", url: SITE_BASE_URL },
    { name: "Syarat & Ketentuan", url: `${SITE_BASE_URL}/terms` },
  ]);

  return (
    <PublicPageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TermsOfServiceView initialCms={cms} />
    </PublicPageShell>
  );
}
