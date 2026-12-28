import { NextResponse } from "next/server";
import { getCatalogProductBySlug, readSiteCMS } from "@/services/cms.service";
import {
  normalizeStandardSpecs,
  resolveLicenseScheme,
  resolveProductLandingProfile,
  resolveProductType,
  shouldShowPricingTable,
} from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getCatalogProductBySlug(slug);

    if (!product) {
      return NextResponse.json(
        { ok: false, error: `Lini produk "${slug}" tidak ditemukan.` },
        { status: 404 }
      );
    }

    const cms = await readSiteCMS();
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
      { headers: { "Cache-Control": "no-store" } }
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
