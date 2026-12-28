import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES } from "@/database/tables";

export interface DeviceSessionRecord {
  userId: string;
  sessionToken: string;
  deviceLabel: string;
  loggedInAt: string;
  lastSeenAt: string;
}

export async function upsertDeviceSession(
  supabase: SupabaseClient,
  input: {
    userId: string;
    sessionToken: string;
    deviceLabel: string;
  }
): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase.from(DB_TABLES.USER_SESSIONS).upsert(
    {
      user_id: input.userId,
      session_token: input.sessionToken,
      device_label: input.deviceLabel,
      logged_in_at: now,
      last_seen_at: now,
    },
    { onConflict: "user_id" }
  );

  if (error) {
    throw new Error(`Gagal menyimpan sesi perangkat: ${error.message}`);
  }
}

export async function getDeviceSession(
  supabase: SupabaseClient,
  userId: string
): Promise<DeviceSessionRecord | null> {
  const { data } = await supabase
    .from(DB_TABLES.USER_SESSIONS)
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return null;

  return {
    userId: data.user_id,
    sessionToken: data.session_token,
    deviceLabel: data.device_label,
    loggedInAt: data.logged_in_at,
    lastSeenAt: data.last_seen_at,
  };
}

export async function deleteDeviceSession(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  await supabase
    .from(DB_TABLES.USER_SESSIONS)
    .delete()
    .eq("user_id", userId);
}
