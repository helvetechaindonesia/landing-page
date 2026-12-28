import type { SupabaseClient } from "@supabase/supabase-js";
import type { OfficeRole, VerificationPurpose } from "@/domain/types";

export interface AccountLoginMeta {
  teamId: string | null;
  authUserId: string;
  name: string;
  role: string;
  access: OfficeRole;
  status: string;
  twoFactorEnabled: boolean;
  avatarUrl: string;
}

export async function getAccountLoginMeta(
  supabase: SupabaseClient,
  email: string
): Promise<AccountLoginMeta | null> {
  const { data, error } = await supabase.rpc("get_account_login_meta", {
    p_email: email.trim().toLowerCase(),
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  const row = data[0] as {
    team_id: string | null;
    auth_user_id: string;
    name: string;
    role: string;
    access: string;
    status: string;
    two_factor_enabled: boolean;
    avatar_url: string;
  };

  return {
    teamId: row.team_id,
    authUserId: row.auth_user_id,
    name: row.name,
    role: row.role,
    access:
      row.access === "Owner" ||
      row.access === "Product" ||
      row.access === "Market" ||
      row.access === "Finance"
        ? row.access
        : "Owner",
    status: row.status || "Aktif",
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    avatarUrl: row.avatar_url || "",
  };
}

export async function storeVerificationCode(
  supabase: SupabaseClient,
  input: {
    id: string;
    email: string;
    purpose: VerificationPurpose;
    codeHash: string;
    payload?: Record<string, unknown>;
    expiresAt: string;
  }
): Promise<void> {
  const { error } = await supabase.rpc("create_verification_code", {
    p_id: input.id,
    p_email: input.email.trim().toLowerCase(),
    p_purpose: input.purpose,
    p_code_hash: input.codeHash,
    p_payload: input.payload ?? {},
    p_expires_at: input.expiresAt,
  });

  if (error) {
    throw new Error(`Gagal menyimpan kode verifikasi: ${error.message}`);
  }
}

export async function checkVerificationCode(
  supabase: SupabaseClient,
  input: {
    id?: string | null;
    email: string;
    purpose: VerificationPurpose;
    codeHash: string;
    consume?: boolean;
  }
): Promise<{
  valid: boolean;
  reason: string;
  payload: Record<string, unknown>;
}> {
  const { data, error } = await supabase.rpc("verify_verification_code", {
    p_id: input.id ?? "",
    p_email: input.email.trim().toLowerCase(),
    p_purpose: input.purpose,
    p_code_hash: input.codeHash,
    p_consume: input.consume ?? true,
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    return {
      valid: false,
      reason: error?.message || "Gagal memverifikasi kode.",
      payload: {},
    };
  }

  const row = data[0] as {
    valid: boolean;
    reason: string;
    payload: Record<string, unknown>;
  };

  return {
    valid: Boolean(row.valid),
    reason: row.reason || "Kode tidak valid.",
    payload: row.payload && typeof row.payload === "object" ? row.payload : {},
  };
}
