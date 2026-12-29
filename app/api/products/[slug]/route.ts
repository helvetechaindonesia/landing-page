import { NextResponse } from "next/server";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import {
  normalizeStandardSpecs,
  resolveLicenseScheme,
  resolveProductLandingProfile,
  resolveProductType,
  shouldShowPricingTable,
} from "@/services/product.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const cms = await getCachedPublicSiteCMS();
    const normalizedSlug = slug.trim().toLowerCase();
    const product =
      cms.products.find((p) => p.id.toLowerCase() === normalizedSlug) ?? null;

    if (!product) {
      return NextResponse.json(
        { ok: false, error: `Lini produk "${slug}" tidak ditemukan.` },
        { status: 404 }
      );
    }

    const profile = resolveProductLandingProfile(product, cms.brand.legalName);

    return NextResponse.json(
      {
        ok: true,
        data: {
          product,
          profile,
          resolvedLicenseScheme: resolveLicenseScheme(product),
          resolvedProductType: resolveProductType(product),
          standardSpecs: normalizeStandardSpecs(product),
          pricingTableVisible: shouldShowPricingTable(product, profile),
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal memuat detail lini produk.",
      },
      { status: 500 }
    );
  }
}
