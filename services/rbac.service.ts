import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { OfficeRole } from "@/domain/types";
import { getTeamMemberByAuthOrEmail } from "@/repositories/team.repository";

export type OfficePermission =
  | "cms:write"
  | "cms:reset"
  | "media:upload"
  | "email:read"
  | "email:send"
  | "email:manage"
  | "user:read"
  | "user:manage"
  | "profile:self";

const ROLE_PERMISSION_MATRIX: Record<OfficeRole, ReadonlySet<OfficePermission>> = {
  Owner: new Set<OfficePermission>([
    "cms:write",
    "cms:reset",
    "media:upload",
    "email:read",
    "email:send",
    "email:manage",
    "user:read",
    "user:manage",
    "profile:self",
  ]),
  Product: new Set<OfficePermission>([
    "cms:write",
    "media:upload",
    "email:read",
    "email:send",
    "email:manage",
    "user:read",
    "profile:self",
  ]),
  Market: new Set<OfficePermission>([
    "cms:write",
    "media:upload",
    "email:read",
    "email:send",
    "email:manage",
    "user:read",
    "profile:self",
  ]),
  Finance: new Set<OfficePermission>([
    "cms:write",
    "media:upload",
    "email:read",
    "email:send",
    "email:manage",
    "user:read",
    "profile:self",
  ]),
};

export function roleHasPermission(
  role: OfficeRole,
  permission: OfficePermission
): boolean {
  return ROLE_PERMISSION_MATRIX[role]?.has(permission) ?? false;
}

export async function resolveActorRole(
  supabase: SupabaseClient,
  user: User
): Promise<{ role: OfficeRole; active: boolean }> {
  const member = await getTeamMemberByAuthOrEmail(
    supabase,
    user.id,
    user.email || ""
  );

  if (member) {
    return {
      role: member.access,
      active: member.status !== "Nonaktif",
    };
  }

  // Fallback for primary bootstrap auth user before team_members sync
  const metaAccess = user.user_metadata?.access as string | undefined;
  const role: OfficeRole =
    metaAccess === "Owner" ||
    metaAccess === "Product" ||
    metaAccess === "Market" ||
    metaAccess === "Finance"
      ? metaAccess
      : "Owner";

  return { role, active: true };
}

export async function assertOfficePermission(
  supabase: SupabaseClient,
  user: User,
  permission: OfficePermission
): Promise<{ allowed: boolean; role: OfficeRole; error?: string }> {
  const { role, active } = await resolveActorRole(supabase, user);

  if (!active) {
    return {
      allowed: false,
      role,
      error: "Akun Anda berstatus Nonaktif dan tidak memiliki akses tindakan ini.",
    };
  }

  if (!roleHasPermission(role, permission)) {
    return {
      allowed: false,
      role,
      error: `Role ${role} tidak memiliki izin untuk tindakan ini. Diperlukan hak akses Owner.`,
    };
  }

  return { allowed: true, role };
}
