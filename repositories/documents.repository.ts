import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type {
  CaseStudy,
  DocumentCategory,
  EditorialDocument,
} from "@/domain/types";
import { slugId, syncTableRows } from "./sync-helpers";

export async function listDocuments(
  supabase: SupabaseClient
): Promise<EditorialDocument[]> {
  const { data } = await supabase
    .from(DB_TABLES.DOCUMENTS)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return DEFAULT_CMS_DATA.documents;
  }

  return data.map((row) => ({
    id: row.id,
    category: (row.category as DocumentCategory) || "publikasi",
    categoryLabel: row.category_label,
    format: row.format,
    edition: row.edition,
    title: row.title,
    summary: row.summary,
    keyPoints: Array.isArray(row.key_points) ? row.key_points : [],
    fileUrl: row.file_url || "",
  }));
}

export async function syncDocuments(
  supabase: SupabaseClient,
  items: EditorialDocument[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.DOCUMENTS,
    items.map((d, idx) => ({
      id: d.id || slugId("doc", d.title, idx),
      sort_order: idx + 1,
      category: d.category || "publikasi",
      category_label: d.categoryLabel,
      format: d.format,
      edition: d.edition,
      title: d.title,
      summary: d.summary,
      key_points: d.keyPoints || [],
      file_url: d.fileUrl || "",
    }))
  );
}

export async function listGenesisArchive(
  supabase: SupabaseClient
): Promise<CaseStudy[]> {
  const { data } = await supabase
    .from(DB_TABLES.GENESIS_ARCHIVE)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return DEFAULT_CMS_DATA.genesisArchive;
  }

  return data.map((row) => ({
    index: row.code,
    badge: row.badge,
    productLine: row.product_line,
    title: row.title,
    category: row.category,
    desc: row.description,
    image: row.image_url,
    fileUrl: row.file_url || "",
  }));
}

export async function syncGenesisArchive(
  supabase: SupabaseClient,
  items: CaseStudy[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.GENESIS_ARCHIVE,
    items.map((g, idx) => ({
      id: slugId("gs", g.index || String(idx + 1), idx),
      sort_order: idx + 1,
      code: g.index || `GS-${String(idx + 1).padStart(2, "0")}`,
      badge: g.badge,
      product_line: g.productLine,
      title: g.title,
      category: g.category,
      description: g.desc,
      image_url: g.image || "",
      file_url: g.fileUrl || "",
    }))
  );
}
