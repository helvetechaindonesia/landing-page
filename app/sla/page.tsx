import type { Metadata } from "next";
import PublicPageShell from "@/features/legal/components/PublicPageShell";
import SlaPolicyView from "@/features/legal/components/SlaPolicyView";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import {
  SITE_BASE_URL,
  buildBreadcrumbJsonLd,
  buildPageAlternates,
} from "@/services/seo.service";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCachedPublicSiteCMS();
  const canonicalUrl = `${SITE_BASE_URL}/sla`;
  const description = `Komitmen ketersediaan sistem (${cms.legalDocs.slaUptime}), waktu respon insiden P1–P3, pencadangan data terenkripsi, dan garansi teknis resmi ${cms.brand.legalName}.`;
  return {
    title: "Kebijakan Lisensi & Tingkat Layanan (SLA)",
    description,
    alternates: buildPageAlternates(canonicalUrl),
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: "Helvetecha",
      title: `Lisensi & SLA — ${cms.brand.legalName}`,
      description,
      images: [`${SITE_BASE_URL}/opengraph-image`],
    },
  };
}

export default async function SlaPage() {
  const cms = await getCachedPublicSiteCMS();
  const jsonLd = buildBreadcrumbJsonLd([
    { name: "Beranda", url: SITE_BASE_URL },
    { name: "Lisensi & SLA", url: `${SITE_BASE_URL}/sla` },
  ]);

  return (
    <PublicPageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SlaPolicyView initialCms={cms} />
    </PublicPageShell>
  );
}
