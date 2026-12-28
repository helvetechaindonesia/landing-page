import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { PartnershipPrinciple } from "@/domain/types";
import { syncTableRows } from "./sync-helpers";

export async function listPolicyPrinciples(
  supabase: SupabaseClient
): Promise<PartnershipPrinciple[]> {
  const { data } = await supabase
    .from(DB_TABLES.POLICY_PRINCIPLES)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return DEFAULT_CMS_DATA.principles;
  }

  return data.map((row) => {
    const notes = Array.isArray(row.notes) ? row.notes : [];
    return {
      index: row.code,
      title: row.title,
      icon: (row.icon as PartnershipPrinciple["icon"]) || "handshake",
      content: row.content,
      ...(notes.length > 0 ? { notes } : {}),
    };
  });
}

export async function syncPolicyPrinciples(
  supabase: SupabaseClient,
  items: PartnershipPrinciple[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.POLICY_PRINCIPLES,
    items.map((p, idx) => ({
      id: `pr-${String(idx + 1).padStart(2, "0")}`,
      sort_order: idx + 1,
      code: p.index || String(idx + 1).padStart(2, "0"),
      title: p.title,
      icon: p.icon || "handshake",
      content: p.content,
      notes: p.notes || [],
    }))
  );
}
