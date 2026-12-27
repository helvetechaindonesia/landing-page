import type { Metadata } from "next";
import { readSiteCMSFromSupabase } from "@/lib/cms-supabase";
import ProductLineLanding from "@/components/product-landing/ProductLineLanding";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cms = await readSiteCMSFromSupabase();
  const product = cms.products.find(
    (p) => p.id.toLowerCase() === slug.toLowerCase()
  );

  if (!product) {
    return {
      title: `Product Line | Helvetecha`,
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
