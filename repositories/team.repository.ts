import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { ActivityLogItem, OfficeRole, TeamMember } from "@/domain/types";
import { slugId, syncTableRows } from "./sync-helpers";

interface TeamRow {
  id: string;
  auth_user_id?: string | null;
  sort_order?: number;
  name: string;
  role: string;
  email: string;
  access: string;
  status: string;
  phone?: string | null;
  department?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  two_factor_enabled?: boolean | null;
  email_alerts?: boolean | null;
  email_verified?: boolean | null;
}

function normalizeRole(raw: string): OfficeRole {
  if (
    raw === "Owner" ||
    raw === "Product" ||
    raw === "Market" ||
    raw === "Finance"
  ) {
    return raw;
  }
  if (raw === "Admin") return "Product";
  return "Market";
}

function mapTeamRow(row: TeamRow): TeamMember {
  return {
    id: row.id,
    authUserId: row.auth_user_id ?? null,
    name: row.name,
    role: row.role,
    email: row.email,
    access: normalizeRole(row.access),
    status:
      row.status === "Nonaktif" || row.status === "Undangan"
        ? row.status
        : "Aktif",
    phone: row.phone ?? "",
    department: row.department ?? "",
    bio: row.bio ?? "",
    avatarUrl: row.avatar_url ?? "",
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    emailAlerts: row.email_alerts ?? true,
    emailVerified: row.email_verified ?? true,
  };
}

export async function listTeamMembers(
  supabase: SupabaseClient,
  includeDefaultsWhenEmpty: boolean
): Promise<TeamMember[]> {
  const { data } = await supabase
    .from(DB_TABLES.TEAM_MEMBERS)
    .select("*")
    .order("sort_order", { ascending: true });

  if (!data || data.length === 0) {
    return includeDefaultsWhenEmpty ? DEFAULT_CMS_DATA.teamMembers : [];
  }

  return (data as TeamRow[]).map(mapTeamRow);
}

export async function getTeamMemberByAuthOrEmail(
  supabase: SupabaseClient,
  authUserId: string,
  email: string
): Promise<TeamMember | null> {
  const { data: byAuth } = await supabase
    .from(DB_TABLES.TEAM_MEMBERS)
    .select("*")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (byAuth) return mapTeamRow(byAuth as TeamRow);

  const { data: byEmail } = await supabase
    .from(DB_TABLES.TEAM_MEMBERS)
    .select("*")
    .ilike("email", email.trim())
    .maybeSingle();

  if (byEmail) return mapTeamRow(byEmail as TeamRow);
  return null;
}

export async function getTeamMemberById(
  supabase: SupabaseClient,
  id: string
): Promise<TeamMember | null> {
  const { data } = await supabase
    .from(DB_TABLES.TEAM_MEMBERS)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data ? mapTeamRow(data as TeamRow) : null;
}

export async function createTeamMemberRecord(
  supabase: SupabaseClient,
  input: {
    id: string;
    authUserId?: string | null;
    sortOrder: number;
    name: string;
    role: string;
    email: string;
    access: OfficeRole;
    status?: "Aktif" | "Nonaktif" | "Undangan";
    phone?: string;
    department?: string;
    bio?: string;
    avatarUrl?: string;
    twoFactorEnabled?: boolean;
    emailAlerts?: boolean;
    emailVerified?: boolean;
  }
): Promise<TeamMember> {
  const { data, error } = await supabase
    .from(DB_TABLES.TEAM_MEMBERS)
    .insert({
      id: input.id,
      auth_user_id: input.authUserId ?? null,
      sort_order: input.sortOrder,
      name: input.name,
      role: input.role,
      email: input.email.trim().toLowerCase(),
      access: input.access,
      status: input.status ?? "Aktif",
      phone: input.phone ?? "",
      department: input.department ?? "",
      bio: input.bio ?? "",
      avatar_url: input.avatarUrl ?? "",
      two_factor_enabled: Boolean(input.twoFactorEnabled),
      email_alerts: input.emailAlerts ?? true,
      email_verified: input.emailVerified ?? true,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Gagal menambahkan anggota tim.");
  }

  return mapTeamRow(data as TeamRow);
}

export async function updateTeamMemberRecord(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<{
    auth_user_id: string | null;
    name: string;
    role: string;
    email: string;
    access: OfficeRole;
    status: "Aktif" | "Nonaktif" | "Undangan";
    phone: string;
    department: string;
    bio: string;
    avatar_url: string;
    two_factor_enabled: boolean;
    email_alerts: boolean;
    email_verified: boolean;
  }>
): Promise<TeamMember> {
  const { data, error } = await supabase
    .from(DB_TABLES.TEAM_MEMBERS)
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Gagal memperbarui data anggota tim.");
  }

  return mapTeamRow(data as TeamRow);
}

export async function deleteTeamMemberRecord(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase
    .from(DB_TABLES.TEAM_MEMBERS)
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Gagal menghapus anggota tim: ${error.message}`);
  }
}

export async function syncTeamMembers(
  supabase: SupabaseClient,
  items: TeamMember[]
): Promise<void> {
  await syncTableRows(
    supabase,
    DB_TABLES.TEAM_MEMBERS,
    items.map((m, idx) => ({
      id: m.id || slugId("tm", m.email || m.name, idx),
      sort_order: idx + 1,
      name: m.name,
      role: m.role,
      email: m.email,
      access: normalizeRole(m.access),
      status: m.status,
      phone: m.phone ?? "",
      department: m.department ?? "",
      bio: m.bio ?? "",
      avatar_url: m.avatarUrl ?? "",
      two_factor_enabled: Boolean(m.twoFactorEnabled),
      email_alerts: m.emailAlerts ?? true,
      email_verified: m.emailVerified ?? true,
    }))
  );
}

export async function listActivityLogs(
  supabase: SupabaseClient,
  includeDefaultsWhenEmpty: boolean,
  limit = 20
): Promise<ActivityLogItem[]> {
  const { data } = await supabase
    .from(DB_TABLES.ACTIVITY_LOGS)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!data || data.length === 0) {
    return includeDefaultsWhenEmpty ? DEFAULT_CMS_DATA.activityLog : [];
  }

  return data.map((row) => ({
    id: row.id,
    timestamp: row.timestamp_label,
    actor: row.actor,
    module: row.module,
    summary: row.summary,
  }));
}

export async function syncActivityLogs(
  supabase: SupabaseClient,
  items: ActivityLogItem[]
): Promise<void> {
  const trimmed = items.slice(0, 20);
  const nowMs = Date.now();
  await syncTableRows(
    supabase,
    DB_TABLES.ACTIVITY_LOGS,
    trimmed.map((log, idx) => ({
      id: log.id || `act-${nowMs}-${idx}`,
      timestamp_label: log.timestamp,
      actor: log.actor,
      module: log.module,
      summary: log.summary,
      created_at: new Date(nowMs - idx * 1000).toISOString(),
    }))
  );
}

export async function appendActivityLog(
  supabase: SupabaseClient,
  entry: {
    id: string;
    timestampLabel: string;
    actor: string;
    module: string;
    summary: string;
    createdAt?: string;
  }
): Promise<void> {
  await supabase.from(DB_TABLES.ACTIVITY_LOGS).insert({
    id: entry.id,
    timestamp_label: entry.timestampLabel,
    actor: entry.actor,
    module: entry.module,
    summary: entry.summary,
    created_at: entry.createdAt ?? new Date().toISOString(),
  });
}
