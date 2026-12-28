import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function hasSupabaseAdminKey(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

/**
 * Returns true if either a local SUPABASE_SERVICE_ROLE_KEY is configured
 * OR the deployed Supabase Edge Function `office-admin-auth` is reachable.
 */
export function hasSupabaseAdminCapability(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function createAdminServerClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function invokeOfficeAdminEdge<T = Record<string, unknown>>(
  payload: Record<string, unknown>,
  bearerToken?: string
): Promise<{
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return {
      ok: false,
      status: 500,
      error: "Konfigurasi Supabase URL / Anon Key belum tersedia.",
    };
  }

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/functions/v1/office-admin-auth`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${bearerToken?.trim() || anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
    } & T;

    if (!res.ok || json.ok === false) {
      return {
        ok: false,
        status: res.status || 400,
        error: json.error || `Gagal menjalankan aksi admin (${res.status}).`,
      };
    }

    return { ok: true, status: res.status, data: json };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menghubungi Supabase Edge Function office-admin-auth.",
    };
  }
}
