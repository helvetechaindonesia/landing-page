import type { Metadata } from "next";
import ProductLineLanding from "@/features/product-landing/components/ProductLineLanding";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";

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
      title: "Product Line | Helvetecha",
    };
  }

  return {
    title: `${product.title} — ${product.subtitle} | Helvetecha`,
    description: product.description,
  };
}

export default async function ProductSubdomainPage({ params }: PageProps) {
  const [{ slug }, cms] = await Promise.all([params, getCachedPublicSiteCMS()]);
  return <ProductLineLanding slug={slug} initialCms={cms} />;
}
