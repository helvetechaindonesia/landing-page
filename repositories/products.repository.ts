import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type {
  DigitalProduct,
  LicenseTier,
  ProductTypeKind,
} from "@/domain/types";
import { slugId, syncTableRows } from "./sync-helpers";

interface ProductRow {
  id: string;
  code: string;
  badge: string;
  license: string;
  license_scheme: string | null;
  product_type: string | null;
  title: string;
  subtitle: string;
  description: string;
  price: string;
  short_price: string;
  image_url: string;
  video_url: string;
  poster_url: string | null;
  icon: string | null;
  features: unknown;
  specs: unknown;
  landing_cms: unknown;
}

function mapProductRow(row: ProductRow): DigitalProduct {
  return {
    id: row.id,
    index: row.code,
    badge: row.badge,
    license: row.license,
    licenseScheme: row.license_scheme || undefined,
    productType: (row.product_type as ProductTypeKind) || undefined,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    price: row.price,
    shortPrice: row.short_price,
    image: row.image_url,
    video: row.video_url,
    poster: row.poster_url || "",
    icon: (row.icon as DigitalProduct["icon"]) || "layers",
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    specs: Array.isArray(row.specs)
      ? (row.specs as { label: string; value: string }[])
      : [],
    landingCms:
      row.landing_cms && typeof row.landing_cms === "object"
        ? (row.landing_cms as DigitalProduct["landingCms"])
        : undefined,
  };
}

export async function listProducts(
  supabase: SupabaseClient
): Promise<DigitalProduct[]> {
  const { data } = await supabase
    .from(DB_TABLES.PRODUCTS)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return DEFAULT_CMS_DATA.products;
  }

  return (data as ProductRow[]).map(mapProductRow);
}

export async function getProductById(
  supabase: SupabaseClient,
  slug: string
): Promise<DigitalProduct | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  const { data } = await supabase
    .from(DB_TABLES.PRODUCTS)
    .select("*")
    .ilike("id", normalized)
    .maybeSingle();

  if (data) {
    return mapProductRow(data as ProductRow);
  }

  return (
    DEFAULT_CMS_DATA.products.find(
      (p) => p.id.toLowerCase() === normalized
    ) ?? null
  );
}

export async function syncProducts(
  supabase: SupabaseClient,
  items: DigitalProduct[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.PRODUCTS,
    items.map((p, idx) => ({
      id: p.id || slugId("prod", p.title, idx),
      sort_order: idx + 1,
      code: p.index || `PL-${String(idx + 1).padStart(2, "0")}`,
      badge: p.badge || "Custom",
      license: p.license || "Prime",
      license_scheme: p.licenseScheme || "Prime",
      product_type: p.productType || "Customize SaaS",
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      price: p.price,
      short_price: p.shortPrice || p.price,
      image_url: p.image || "",
      video_url: p.video || "",
      poster_url: p.poster || "",
      icon: p.icon || "layers",
      features: p.features || [],
      specs: p.specs || [],
      landing_cms: p.landingCms || {},
    }))
  );
}

export async function listLicenseTiers(
  supabase: SupabaseClient
): Promise<LicenseTier[]> {
  const { data } = await supabase
    .from(DB_TABLES.LICENSE_TIERS)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return DEFAULT_CMS_DATA.licenseTiers;
  }

  return data.map((row) => ({
    id: row.id,
    index: row.code,
    licenseName: row.license_name,
    productType: row.product_type,
    tagline: row.tagline,
    description: row.description,
    icon: (row.icon as LicenseTier["icon"]) || "layers",
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
  }));
}

export async function syncLicenseTiers(
  supabase: SupabaseClient,
  items: LicenseTier[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.LICENSE_TIERS,
    items.map((t, idx) => ({
      id: t.id || slugId("tier", t.licenseName, idx),
      sort_order: idx + 1,
      code: t.index || String(idx + 1).padStart(2, "0"),
      license_name: t.licenseName,
      product_type: t.productType,
      tagline: t.tagline,
      description: t.description,
      icon: t.icon || "layers",
      highlights: t.highlights || [],
    }))
  );
}
