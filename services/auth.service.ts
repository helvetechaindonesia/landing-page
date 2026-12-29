import crypto from "node:crypto";
import {
  createAdminServerClient,
  invokeOfficeAdminEdge,
} from "@/database/admin";
import {
  OFFICE_DEVICE_COOKIE,
  OFFICE_REMEMBER_COOKIE,
  OFFICE_SESSION_REMEMBER_MAX_AGE,
  OFFICE_SESSION_SHORT_MAX_AGE,
  createCookieServerClient,
  getAuthenticatedOfficeClient,
} from "@/database/server";
import { createStatelessServerClient } from "@/database/stateless";
import type { OfficeRole, OfficeSessionInfo } from "@/domain/types";
import { getAccountLoginMeta } from "@/repositories/otp.repository";
import {
  deleteDeviceSession,
  upsertDeviceSession,
} from "@/repositories/session.repository";
import {
  appendActivityLog,
  getTeamMemberByAuthOrEmail,
} from "@/repositories/team.repository";
import { issueOtpChallenge, verifyOtpChallenge } from "./otp.service";
import { logSecurityEvent, validateStrongPassword } from "./security.service";

export function formatAuditTimestamp(date = new Date()): string {
  return (
    date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    " · " +
    date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

export function parseDeviceLabel(userAgent?: string | null): string {
  if (!userAgent) return "Web Browser";
  const ua = userAgent.toLowerCase();
  const browser = ua.includes("edg")
    ? "Edge"
    : ua.includes("chrome")
      ? "Chrome"
      : ua.includes("firefox")
        ? "Firefox"
        : ua.includes("safari")
          ? "Safari"
          : "Browser";
  const os = ua.includes("windows")
    ? "Windows"
    : ua.includes("mac os")
      ? "macOS"
      : ua.includes("android")
        ? "Android"
        : ua.includes("iphone") || ua.includes("ipad")
          ? "iOS"
          : ua.includes("linux")
            ? "Linux"
            : "Perangkat";
  return `${browser} · ${os}`;
}

export interface LoginResult {
  ok: boolean;
  status: number;
  error?: string;
  requires2FA?: boolean;
  challengeId?: string;
  maskedEmail?: string;
  deliveryMode?: "resend" | "smtp" | "cloudflare" | "dev_outbox";
  devCode?: string;
  user?: {
    id: string;
    email: string | undefined;
    fullName: string;
    role: string;
    access: OfficeRole;
  };
  session?: {
    expiresAt: string | null;
    rememberMe: boolean;
  };
}

async function completeAuthenticatedLogin(opts: {
  email: string;
  password: string;
  rememberMe: boolean;
  deviceLabel: string;
  via2FA: boolean;
}): Promise<LoginResult> {
  const { supabase, cookieStore } = await createCookieServerClient({
    rememberMe: opts.rememberMe,
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email: opts.email,
    password: opts.password,
  });

  if (error || !data.user || !data.session) {
    logSecurityEvent({
      event: "auth_login_failed",
      severity: "warn",
      actor: opts.email,
      path: "/api/auth/login",
      detail: "Invalid credentials",
    });
    return {
      ok: false,
      status: 401,
      error: "Email atau kata sandi tidak sesuai. Silakan periksa kembali.",
    };
  }

  // Enforce 1-device-only session: register fresh device token & revoke other sessions
  const deviceToken = crypto.randomUUID();
  await upsertDeviceSession(supabase, {
    userId: data.user.id,
    sessionToken: deviceToken,
    deviceLabel: opts.deviceLabel,
  });

  try {
    await supabase.auth.signOut({ scope: "others" });
  } catch {
    // Best-effort revocation; device token guard enforces single-device strictly
  }

  const maxAge = opts.rememberMe
    ? OFFICE_SESSION_REMEMBER_MAX_AGE
    : OFFICE_SESSION_SHORT_MAX_AGE;

  const cookieBase = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };

  cookieStore.set(OFFICE_REMEMBER_COOKIE, opts.rememberMe ? "1" : "0", cookieBase);
  cookieStore.set(OFFICE_DEVICE_COOKIE, deviceToken, cookieBase);

  const member = await getTeamMemberByAuthOrEmail(
    supabase,
    data.user.id,
    opts.email
  );
  const actorName =
    member?.name ||
    (data.user.user_metadata?.full_name as string | undefined) ||
    data.user.email ||
    "Admin Helvetecha";
  const access: OfficeRole = member?.access || "Owner";

  const now = new Date();
  await appendActivityLog(supabase, {
    id: `act-login-${now.getTime()}`,
    timestampLabel: formatAuditTimestamp(now),
    actor: actorName,
    module: "Keamanan & Sesi",
    summary: `Masuk ke Office (${opts.deviceLabel}${opts.via2FA ? " · 2FA Email" : ""}${opts.rememberMe ? " · Ingat Saya" : ""})`,
    createdAt: now.toISOString(),
  });

  return {
    ok: true,
    status: 200,
    user: {
      id: data.user.id,
      email: data.user.email,
      fullName: actorName,
      role:
        member?.role ||
        (data.user.user_metadata?.role as string | undefined) ||
        "Administrator",
      access,
    },
    session: {
      expiresAt: data.session.expires_at
        ? new Date(data.session.expires_at * 1000).toISOString()
        : null,
      rememberMe: opts.rememberMe,
    },
  };
}

export async function loginOfficeUser(
  input: {
    email?: string;
    password?: string;
    rememberMe?: boolean;
  },
  userAgent?: string | null
): Promise<LoginResult> {
  const email = (input.email || "").trim().toLowerCase();
  const password = input.password || "";
  const rememberMe = Boolean(input.rememberMe);
  const deviceLabel = parseDeviceLabel(userAgent);

  if (!email || !password) {
    return {
      ok: false,
      status: 400,
      error: "Email dan kata sandi wajib diisi.",
    };
  }

  const stateless = createStatelessServerClient();
  if (stateless) {
    const meta = await getAccountLoginMeta(stateless, email);
    if (meta && meta.status === "Nonaktif") {
      return {
        ok: false,
        status: 403,
        error: "Akun ini sedang dinonaktifkan oleh administrator.",
      };
    }

    // If 2FA is enabled for this account, verify credentials statelessly first (zero cookies yet) then issue 6-digit Email OTP
    if (meta && meta.twoFactorEnabled) {
      const { data: credCheck, error: credErr } =
        await stateless.auth.signInWithPassword({ email, password });

      if (credErr || !credCheck.user) {
        return {
          ok: false,
          status: 401,
          error: "Email atau kata sandi tidak sesuai. Silakan periksa kembali.",
        };
      }

      const challenge = await issueOtpChallenge(stateless, {
        email,
        purpose: "login_2fa",
        recipientName: meta.name,
        payload: { rememberMe },
      });

      if (!challenge.ok) {
        return {
          ok: false,
          status: 502,
          error:
            challenge.error ||
            "Gagal mengirim kode verifikasi 2 langkah ke email Anda.",
        };
      }

      return {
        ok: true,
        status: 200,
        requires2FA: true,
        challengeId: challenge.challengeId,
        maskedEmail: challenge.maskedEmail,
        deliveryMode: challenge.deliveryMode,
        ...(challenge.devCode ? { devCode: challenge.devCode } : {}),
      };
    }
  }

  return completeAuthenticatedLogin({
    email,
    password,
    rememberMe,
    deviceLabel,
    via2FA: false,
  });
}

export async function verifyLoginTwoFactor(
  input: {
    challengeId?: string;
    email?: string;
    password?: string;
    code?: string;
    rememberMe?: boolean;
  },
  userAgent?: string | null
): Promise<LoginResult> {
  const email = (input.email || "").trim().toLowerCase();
  const password = input.password || "";
  const code = (input.code || "").trim();

  if (!email || !password || !code) {
    return {
      ok: false,
      status: 400,
      error: "Email, kata sandi, dan kode 6 digit wajib dilengkapi.",
    };
  }

  const stateless = createStatelessServerClient();
  if (!stateless) {
    return {
      ok: false,
      status: 500,
      error: "Konfigurasi Supabase belum tersedia.",
    };
  }

  const verified = await verifyOtpChallenge(stateless, {
    challengeId: input.challengeId,
    email,
    purpose: "login_2fa",
    code,
    consume: true,
  });

  if (!verified.valid) {
    return { ok: false, status: 401, error: verified.reason };
  }

  const rememberMe = Boolean(
    input.rememberMe ?? verified.payload?.rememberMe ?? false
  );

  return completeAuthenticatedLogin({
    email,
    password,
    rememberMe,
    deviceLabel: parseDeviceLabel(userAgent),
    via2FA: true,
  });
}

export async function requestForgotPasswordOtp(emailInput?: string) {
  const email = (emailInput || "").trim().toLowerCase();
  if (!email) {
    return { ok: false as const, status: 400, error: "Email wajib diisi." };
  }

  const stateless = createStatelessServerClient();
  if (!stateless) {
    return {
      ok: false as const,
      status: 500,
      error: "Konfigurasi server belum siap.",
    };
  }

  const meta = await getAccountLoginMeta(stateless, email);
  if (!meta) {
    return {
      ok: false as const,
      status: 404,
      error: "Email tidak terdaftar sebagai akun Helvetecha Office.",
    };
  }

  if (meta.status === "Nonaktif") {
    return {
      ok: false as const,
      status: 403,
      error: "Akun ini sedang dinonaktifkan. Hubungi Owner Helvetecha.",
    };
  }

  const challenge = await issueOtpChallenge(stateless, {
    email,
    purpose: "password_reset",
    recipientName: meta.name,
    payload: { authUserId: meta.authUserId },
  });

  if (!challenge.ok) {
    return {
      ok: false as const,
      status: 502,
      error: challenge.error || "Gagal mengirim kode reset kata sandi.",
    };
  }

  return {
    ok: true as const,
    status: 200,
    challengeId: challenge.challengeId!,
    maskedEmail: challenge.maskedEmail!,
    deliveryMode: challenge.deliveryMode!,
    ...(challenge.devCode ? { devCode: challenge.devCode } : {}),
  };
}

export async function confirmForgotPasswordReset(input: {
  challengeId?: string;
  email?: string;
  code?: string;
  newPassword?: string;
}) {
  const email = (input.email || "").trim().toLowerCase();
  const code = (input.code || "").trim();
  const newPassword = input.newPassword || "";

  if (!email || !code || !newPassword) {
    return {
      ok: false as const,
      status: 400,
      error: "Email, kode verifikasi, dan kata sandi baru wajib diisi.",
    };
  }

  const pwdCheck = validateStrongPassword(newPassword);
  if (!pwdCheck.valid) {
    return {
      ok: false as const,
      status: 400,
      error: pwdCheck.error || "Kata sandi baru tidak memenuhi standar keamanan.",
    };
  }

  const stateless = createStatelessServerClient();
  if (!stateless) {
    return {
      ok: false as const,
      status: 500,
      error: "Konfigurasi Supabase belum tersedia.",
    };
  }

  const adminClient = createAdminServerClient();

  // If SUPABASE_SERVICE_ROLE_KEY is not present locally, delegate OTP verification + password reset
  // atomically to the deployed Supabase Edge Function `office-admin-auth`.
  if (!adminClient) {
    const edgeRes = await invokeOfficeAdminEdge<{ message?: string }>({
      action: "reset_password",
      challengeId: input.challengeId || "",
      email,
      code,
      newPassword,
    });

    if (!edgeRes.ok) {
      return {
        ok: false as const,
        status: edgeRes.status,
        error: edgeRes.error || "Gagal mengatur ulang kata sandi.",
      };
    }

    return {
      ok: true as const,
      status: 200,
      message:
        edgeRes.data?.message ||
        "Kata sandi berhasil diatur ulang. Silakan masuk dengan kata sandi baru Anda.",
    };
  }

  const verified = await verifyOtpChallenge(stateless, {
    challengeId: input.challengeId,
    email,
    purpose: "password_reset",
    code,
    consume: true,
  });

  if (!verified.valid) {
    return { ok: false as const, status: 400, error: verified.reason };
  }

  const meta = await getAccountLoginMeta(stateless, email);
  const authUserId =
    (verified.payload?.authUserId as string | undefined) || meta?.authUserId;

  if (!authUserId) {
    return {
      ok: false as const,
      status: 404,
      error: "Akun autentikasi tidak ditemukan.",
    };
  }

  const { error: updErr } = await adminClient.auth.admin.updateUserById(
    authUserId,
    { password: newPassword }
  );

  if (updErr) {
    return { ok: false as const, status: 400, error: updErr.message };
  }

  // Clear existing active device session so old devices are forced to log in again
  await deleteDeviceSession(adminClient, authUserId);

  await appendActivityLog(adminClient, {
    id: `act-reset-${Date.now()}`,
    timestampLabel: formatAuditTimestamp(),
    actor: meta?.name || email,
    module: "Keamanan & Sesi",
    summary: `Mengatur ulang kata sandi via kode verifikasi email (${email})`,
  });

  return {
    ok: true as const,
    status: 200,
    message:
      "Kata sandi berhasil diatur ulang. Silakan masuk dengan kata sandi baru Anda.",
  };
}

export async function logoutOfficeUser(): Promise<void> {
  const { supabase, cookieStore } = await createCookieServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    try {
      await deleteDeviceSession(supabase, user.id);
    } catch {
      // Best-effort cleanup
    }
  }

  await supabase.auth.signOut();

  const clearOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };

  cookieStore.set(OFFICE_REMEMBER_COOKIE, "", clearOpts);
  cookieStore.set(OFFICE_DEVICE_COOKIE, "", clearOpts);
}

export async function getOfficeSessionInfo(): Promise<OfficeSessionInfo> {
  try {
    const { supabase, user, session, rememberMe, sessionReplaced, deviceSession } =
      await getAuthenticatedOfficeClient();

    if (!user) {
      return {
        authenticated: false,
        sessionReplaced,
        user: null,
        session: null,
      };
    }

    const member = await getTeamMemberByAuthOrEmail(
      supabase,
      user.id,
      user.email || ""
    );

    return {
      authenticated: true,
      sessionReplaced: false,
      user: {
        id: user.id,
        email: user.email || "",
        fullName:
          member?.name ||
          (user.user_metadata?.full_name as string | undefined) ||
          user.email ||
          "Admin Helvetecha",
        role:
          member?.role ||
          (user.user_metadata?.role as string | undefined) ||
          "Administrator",
        access: member?.access || "Owner",
        avatarUrl:
          member?.avatarUrl ||
          (user.user_metadata?.avatar_url as string | undefined) ||
          "",
        phone: member?.phone || "",
        department: member?.department || "",
        bio: member?.bio || "",
        twoFactorEnabled: Boolean(member?.twoFactorEnabled),
        emailAlerts: member?.emailAlerts ?? true,
        lastSignInAt: user.last_sign_in_at || null,
      },
      session: {
        expiresAt: session?.expires_at
          ? new Date(session.expires_at * 1000).toISOString()
          : null,
        rememberMe,
        maxAgeLabel: rememberMe
          ? "30 Hari (Ingat Saya)"
          : "24 Jam (Sesi Otomatis)",
        cookiePolicy: "HttpOnly · SameSite=Lax · 1 Perangkat Aktif",
        deviceLabel: deviceSession?.device_label || "Perangkat Saat Ini",
        loggedInAt: deviceSession?.logged_in_at || null,
      },
    };
  } catch {
    return { authenticated: false, user: null, session: null };
  }
}

export async function changeOfficePassword(input: {
  currentPassword?: string;
  newPassword?: string;
}): Promise<{
  ok: boolean;
  status: number;
  loggedOut?: boolean;
  message?: string;
  error?: string;
}> {
  const { supabase, user, cookieStore } = await getAuthenticatedOfficeClient();
  if (!user || !user.email) {
    return {
      ok: false,
      status: 401,
      error: "Sesi login tidak valid. Silakan masuk ulang.",
    };
  }

  const currentPassword = input.currentPassword || "";
  const newPassword = input.newPassword || "";

  if (!currentPassword || !newPassword) {
    return {
      ok: false,
      status: 400,
      error: "Kata sandi lama dan baru wajib diisi.",
    };
  }

  const pwdCheck = validateStrongPassword(newPassword);
  if (!pwdCheck.valid) {
    return {
      ok: false,
      status: 400,
      error: pwdCheck.error || "Kata sandi baru tidak memenuhi standar keamanan.",
    };
  }

  const { error: verifyErr } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (verifyErr) {
    return {
      ok: false,
      status: 400,
      error: "Kata sandi saat ini tidak sesuai.",
    };
  }

  const { error: updateErr } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateErr) {
    return { ok: false, status: 400, error: updateErr.message };
  }

  const now = new Date();
  await appendActivityLog(supabase, {
    id: `act-pwd-${now.getTime()}`,
    timestampLabel: formatAuditTimestamp(now),
    actor:
      (user.user_metadata?.full_name as string | undefined) || user.email,
    module: "Keamanan & Sesi",
    summary: `Memperbarui kata sandi & mengakhiri sesi otomatis (${user.email})`,
    createdAt: now.toISOString(),
  });

  // Point 7: Automatically sign out user across all devices & clear session cookies
  await deleteDeviceSession(supabase, user.id);
  await supabase.auth.signOut({ scope: "global" });

  const clearOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
  cookieStore.set(OFFICE_REMEMBER_COOKIE, "", clearOpts);
  cookieStore.set(OFFICE_DEVICE_COOKIE, "", clearOpts);

  return {
    ok: true,
    status: 200,
    loggedOut: true,
    message:
      "Kata sandi berhasil diperbarui. Demi keamanan, Anda telah keluar otomatis—silakan masuk kembali dengan kata sandi baru.",
  };
}
