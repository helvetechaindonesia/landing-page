import type { Metadata } from "next";
import PrivacyPolicyView from "@/features/legal/components/PrivacyPolicyView";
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
  const canonicalUrl = `${SITE_BASE_URL}/privacy`;
  return {
    title: "Kebijakan Privasi (UU PDP)",
    description: cms.legalDocs.privacySummary,
    alternates: buildPageAlternates(canonicalUrl),
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: "Helvetecha",
      title: `Kebijakan Privasi — ${cms.brand.legalName}`,
      description: cms.legalDocs.privacySummary,
      images: [`${SITE_BASE_URL}/opengraph-image`],
    },
  };
}

export default async function PrivacyPage() {
  const cms = await getCachedPublicSiteCMS();
  const jsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda", url: SITE_BASE_URL },
    { name: "Kebijakan Privasi", url: `${SITE_BASE_URL}/privacy` },
  ]);

  return (
    <PublicPageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PrivacyPolicyView initialCms={cms} />
    </PublicPageShell>
  );
}
