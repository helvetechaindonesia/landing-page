import { NextResponse } from "next/server";
import { listCatalogProducts } from "@/services/cms.service";
import {
  normalizeStandardSpecs,
  resolveLicenseScheme,
  resolveProductType,
  shouldShowPricingTable,
} from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await listCatalogProducts();
    const enriched = products.map((product) => ({
      ...product,
      resolvedLicenseScheme: resolveLicenseScheme(product),
      resolvedProductType: resolveProductType(product),
      standardSpecs: normalizeStandardSpecs(product),
      pricingTableVisible: shouldShowPricingTable(product),
    }));

    return NextResponse.json(
      { ok: true, count: enriched.length, data: enriched },
      { headers: { "Cache-Control": "no-store" } }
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
