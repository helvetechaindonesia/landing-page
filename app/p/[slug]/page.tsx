import type { Metadata } from "next";
import ProductLineLanding from "@/features/product-landing/components/ProductLineLanding";
import { getCatalogProductBySlug } from "@/services/cms.service";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProductBySlug(slug);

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
  const { slug } = await params;
  return <ProductLineLanding slug={slug} />;
}
