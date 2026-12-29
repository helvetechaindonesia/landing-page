import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { StrategicPartner, WorkflowStep } from "@/domain/types";
import { syncTableRows } from "./sync-helpers";

export async function listWorkflowSteps(
  supabase: SupabaseClient
): Promise<WorkflowStep[]> {
  const { data } = await supabase
    .from(DB_TABLES.WORKFLOW_STEPS)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return DEFAULT_CMS_DATA.workflowSteps;
  }

  return data.map((row) => ({
    step: row.step,
    title: row.title,
    headline: row.headline,
    desc: row.description,
    detailPrimary: row.detail_primary,
    detailSecondary: row.detail_secondary,
  }));
}

export async function syncWorkflowSteps(
  supabase: SupabaseClient,
  items: WorkflowStep[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.WORKFLOW_STEPS,
    items.map((s, idx) => ({
      id: s.step || String(idx + 1).padStart(2, "0"),
      sort_order: idx + 1,
      step: s.step || String(idx + 1).padStart(2, "0"),
      title: s.title,
      headline: s.headline,
      description: s.desc,
      detail_primary: s.detailPrimary,
      detail_secondary: s.detailSecondary,
    }))
  );
}

export async function listPartners(
  supabase: SupabaseClient
): Promise<StrategicPartner[]> {
  const { data } = await supabase
    .from(DB_TABLES.PARTNERS)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return DEFAULT_CMS_DATA.partners;
  }

  return data.map((row) => ({
    code: row.code,
    name: row.name,
    sector: row.sector,
    logoUrl: typeof row.logo_url === "string" ? row.logo_url : "",
  }));
}

export async function syncPartners(
  supabase: SupabaseClient,
  items: StrategicPartner[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.PARTNERS,
    items.map((p, idx) => ({
      id: `partner-${String(idx + 1).padStart(2, "0")}`,
      sort_order: idx + 1,
      code: p.code || String(idx + 1).padStart(2, "0"),
      name: p.name,
      sector: p.sector,
      logo_url: (p.logoUrl || "").trim(),
    }))
  );
}
