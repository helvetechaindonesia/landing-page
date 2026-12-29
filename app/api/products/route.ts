import { NextResponse } from "next/server";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import {
  normalizeStandardSpecs,
  resolveLicenseScheme,
  resolveProductType,
  shouldShowPricingTable,
} from "@/services/product.service";

export async function GET() {
  try {
    const cms = await getCachedPublicSiteCMS();
    const enriched = cms.products.map((product) => ({
      ...product,
      resolvedLicenseScheme: resolveLicenseScheme(product),
      resolvedProductType: resolveProductType(product),
      standardSpecs: normalizeStandardSpecs(product),
      pricingTableVisible: shouldShowPricingTable(product),
    }));

    return NextResponse.json(
      { ok: true, count: enriched.length, data: enriched },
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
            : "Gagal memuat daftar lini produk.",
      },
      { status: 500 }
    );
  }
}
