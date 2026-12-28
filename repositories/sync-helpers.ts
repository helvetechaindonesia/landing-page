import type { SupabaseClient } from "@supabase/supabase-js";

export function slugId(
  prefix: string,
  raw: string | undefined,
  idx: number
): string {
  const clean = (raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean ? `${prefix}-${clean}` : `${prefix}-${idx + 1}`;
}

export async function syncTableRows<T extends { id: string }>(
  supabase: SupabaseClient,
  table: string,
  rows: T[]
): Promise<void> {
  const { data: existing, error: fetchErr } = await supabase
    .from(table)
    .select("id");

  if (fetchErr) {
    throw new Error(`Gagal membaca tabel ${table}: ${fetchErr.message}`);
  }

  if (rows.length > 0) {
    const { error: upsertErr } = await supabase
      .from(table)
      .upsert(rows, { onConflict: "id" });

    if (upsertErr) {
      throw new Error(`Gagal menyimpan tabel ${table}: ${upsertErr.message}`);
    }
  }

  const keepIds = new Set(rows.map((r) => r.id));
  const staleIds = (existing || [])
    .map((r: { id: string }) => r.id)
    .filter((id) => !keepIds.has(id));

  if (staleIds.length > 0) {
    const { error: deleteErr } = await supabase
      .from(table)
      .delete()
      .in("id", staleIds);

    if (deleteErr) {
      throw new Error(`Gagal membersihkan tabel ${table}: ${deleteErr.message}`);
    }
  }
}

export async function countTableRows(
  supabase: SupabaseClient,
  table: string
): Promise<{ count: number | null; error: string | null }> {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });

  if (error) {
    return { count: null, error: error.message };
  }

  return { count: count ?? 0, error: null };
}
