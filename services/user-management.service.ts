import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  createAdminServerClient,
  hasSupabaseAdminCapability,
  invokeOfficeAdminEdge,
} from "@/database/admin";
import {
  OFFICE_ROLES,
  type OfficeRole,
  type OfficeUserProfile,
  type TeamMember,
} from "@/domain/types";
import {
  getSiteSettings,
  upsertSiteSettings,
} from "@/repositories/settings.repository";
import {
  appendActivityLog,
  createTeamMemberRecord,
  deleteTeamMemberRecord,
  getTeamMemberByAuthOrEmail,
  getTeamMemberById,
  listTeamMembers,
  updateTeamMemberRecord,
} from "@/repositories/team.repository";
import { formatAuditTimestamp } from "./auth.service";
import { validateDeliverableEmail } from "./email-transport.service";
import { issueOtpChallenge, verifyOtpChallenge } from "./otp.service";
import { validateStrongPassword } from "./security.service";

function isValidRole(role: string): role is OfficeRole {
  return (OFFICE_ROLES as string[]).includes(role);
}

export async function listOfficeUsers(supabase: SupabaseClient) {
  const users = await listTeamMembers(supabase, true);
  return {
    users,
    adminKeyConfigured: hasSupabaseAdminCapability(),
  };
}

export async function requestNewUserEmailOtp(
  supabase: SupabaseClient,
  input: { email?: string; name?: string }
) {
  const email = (input.email || "").trim().toLowerCase();
  if (!email) {
    return { ok: false as const, status: 400, error: "Email wajib diisi." };
  }

  // Real DNS MX + syntax validation to reject fake/fictitious email addresses
  const check = await validateDeliverableEmail(email);
  if (!check.valid) {
    return {
      ok: false as const,
      status: 400,
      error: check.reason || "Alamat email tidak valid.",
    };
  }

  const existing = await listTeamMembers(supabase, false);
  if (existing.some((m) => m.email.toLowerCase() === email)) {
    return {
      ok: false as const,
      status: 409,
      error: `Email ${email} sudah terdaftar di daftar tim Helvetecha Office.`,
    };
  }

  const issued = await issueOtpChallenge(supabase, {
    email,
    purpose: "user_email_verify",
    recipientName: input.name?.trim(),
  });

  if (!issued.ok) {
    return {
      ok: false as const,
      status: 502,
      error: issued.error || "Gagal mengirim kode verifikasi email.",
    };
  }

  return {
    ok: true as const,
    status: 200,
    challengeId: issued.challengeId!,
    maskedEmail: issued.maskedEmail!,
    deliveryMode: issued.deliveryMode!,
    ...(issued.devCode ? { devCode: issued.devCode } : {}),
  };
}

export async function createVerifiedOfficeUser(
  supabase: SupabaseClient,
  actor: { name: string; email: string; accessToken?: string },
  input: {
    name?: string;
    role?: string;
    email?: string;
    access?: string;
    password?: string;
    phone?: string;
    department?: string;
    challengeId?: string;
    verificationCode?: string;
  }
) {
  const name = (input.name || "").trim();
  const role = (input.role || "").trim() || "Team Member";
  const email = (input.email || "").trim().toLowerCase();
  const access = (input.access || "").trim();
  const password = input.password || "";
  const verificationCode = (input.verificationCode || "").trim();

  if (!name || !email || !password) {
    return {
      ok: false as const,
      status: 400,
      error: "Nama lengkap, email, dan kata sandi awal wajib diisi.",
    };
  }

  if (!isValidRole(access)) {
    return {
      ok: false as const,
      status: 400,
      error: "Role tidak valid. Pilih: Owner, Product, Market, atau Finance.",
    };
  }

  const pwdCheck = validateStrongPassword(password);
  if (!pwdCheck.valid) {
    return {
      ok: false as const,
      status: 400,
      error: pwdCheck.error || "Kata sandi awal tidak memenuhi standar keamanan.",
    };
  }

  // Mandatory real email ownership verification via 6-digit OTP
  const verified = await verifyOtpChallenge(supabase, {
    challengeId: input.challengeId,
    email,
    purpose: "user_email_verify",
    code: verificationCode,
    consume: true,
  });

  if (!verified.valid) {
    return {
      ok: false as const,
      status: 400,
      error: verified.reason,
    };
  }

  const adminClient = createAdminServerClient();
  let createdAuthUserId: string | null = null;

  if (adminClient) {
    // Create real Supabase Auth account directly with service_role key
    const { data: createdAuth, error: authErr } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: name,
          role,
          access,
        },
      });

    if (authErr || !createdAuth.user) {
      return {
        ok: false as const,
        status: 400,
        error:
          authErr?.message ||
          "Gagal membuat akun autentikasi di Supabase Auth.",
      };
    }
    createdAuthUserId = createdAuth.user.id;
  } else {
    // Delegate securely to Supabase Edge Function `office-admin-auth` authenticated by caller JWT
    const edgeRes = await invokeOfficeAdminEdge<{ userId?: string }>(
      {
        action: "create_user",
        email,
        password,
        name,
        role,
        access,
      },
      actor.accessToken
    );

    if (!edgeRes.ok || !edgeRes.data?.userId) {
      return {
        ok: false as const,
        status: edgeRes.status,
        error:
          edgeRes.error ||
          "Gagal membuat akun autentikasi di Supabase Auth.",
      };
    }
    createdAuthUserId = edgeRes.data.userId;
  }

  const currentMembers = await listTeamMembers(supabase, false);
  const newMember = await createTeamMemberRecord(adminClient ?? supabase, {
    id: `tm-${Date.now()}`,
    authUserId: createdAuthUserId,
    sortOrder: currentMembers.length + 1,
    name,
    role,
    email,
    access,
    status: "Aktif",
    phone: (input.phone || "").trim(),
    department: (input.department || "").trim(),
    emailVerified: true,
  });

  await appendActivityLog(supabase, {
    id: `act-user-add-${Date.now()}`,
    timestampLabel: formatAuditTimestamp(),
    actor: actor.name,
    module: "Manajemen Tim",
    summary: `Menambahkan akun ${name} (${email} · Role: ${access}) dengan email terverifikasi`,
  });

  return { ok: true as const, status: 201, user: newMember };
}

export async function updateOfficeUser(
  supabase: SupabaseClient,
  actor: { id: string; name: string; accessToken?: string },
  id: string,
  input: {
    name?: string;
    role?: string;
    access?: string;
    status?: "Aktif" | "Nonaktif" | "Undangan";
    phone?: string;
    department?: string;
    twoFactorEnabled?: boolean;
    newPassword?: string;
  }
) {
  const target = await getTeamMemberById(supabase, id);
  if (!target) {
    return {
      ok: false as const,
      status: 404,
      error: "Data anggota tim tidak ditemukan.",
    };
  }

  if (input.access && !isValidRole(input.access)) {
    return {
      ok: false as const,
      status: 400,
      error: "Role tidak valid. Pilih: Owner, Product, Market, atau Finance.",
    };
  }

  // Safeguard: never leave zero active Owners
  const allMembers = await listTeamMembers(supabase, false);
  const activeOwners = allMembers.filter(
    (m) => m.access === "Owner" && m.status === "Aktif"
  );
  const removingOwnerPrivilege =
    target.access === "Owner" &&
    ((input.access && input.access !== "Owner") ||
      (input.status && input.status !== "Aktif"));

  if (removingOwnerPrivilege && activeOwners.length <= 1) {
    return {
      ok: false as const,
      status: 400,
      error: "Minimal harus ada 1 akun Owner yang aktif.",
    };
  }

  const dbPatch: Parameters<typeof updateTeamMemberRecord>[2] = {};
  if (input.name !== undefined) dbPatch.name = input.name.trim();
  if (input.role !== undefined) dbPatch.role = input.role.trim();
  if (input.access !== undefined && isValidRole(input.access)) {
    dbPatch.access = input.access;
  }
  if (input.status !== undefined) dbPatch.status = input.status;
  if (input.phone !== undefined) dbPatch.phone = input.phone.trim();
  if (input.department !== undefined)
    dbPatch.department = input.department.trim();
  if (input.twoFactorEnabled !== undefined) {
    dbPatch.two_factor_enabled = Boolean(input.twoFactorEnabled);
  }

  if (input.newPassword && input.newPassword.trim().length > 0) {
    const pwdCheck = validateStrongPassword(input.newPassword);
    if (!pwdCheck.valid) {
      return {
        ok: false as const,
        status: 400,
        error: pwdCheck.error || "Kata sandi baru tidak memenuhi standar keamanan.",
      };
    }
  }

  const adminClient = createAdminServerClient();
  if (target.authUserId) {
    const userMetadata = {
      full_name: dbPatch.name ?? target.name,
      role: dbPatch.role ?? target.role,
      access: dbPatch.access ?? target.access,
    };
    const nextPassword =
      input.newPassword && input.newPassword.length >= 8
        ? input.newPassword
        : undefined;

    if (adminClient) {
      await adminClient.auth.admin.updateUserById(target.authUserId, {
        user_metadata: userMetadata,
        ...(nextPassword ? { password: nextPassword } : {}),
      });
    } else if (actor.accessToken) {
      const edgeRes = await invokeOfficeAdminEdge(
        {
          action: "update_user",
          authUserId: target.authUserId,
          userMetadata,
          ...(nextPassword ? { newPassword: nextPassword } : {}),
        },
        actor.accessToken
      );
      if (!edgeRes.ok) {
        return {
          ok: false as const,
          status: edgeRes.status,
          error:
            edgeRes.error || "Gagal memperbarui kredensial di Supabase Auth.",
        };
      }
    }
  }

  const updated = await updateTeamMemberRecord(
    adminClient ?? supabase,
    id,
    dbPatch
  );

  await appendActivityLog(supabase, {
    id: `act-user-upd-${Date.now()}`,
    timestampLabel: formatAuditTimestamp(),
    actor: actor.name,
    module: "Manajemen Tim",
    summary: `Memperbarui akun ${updated.name} (Role: ${updated.access} · ${updated.status})`,
  });

  return { ok: true as const, status: 200, user: updated };
}

export async function deleteOfficeUser(
  supabase: SupabaseClient,
  actor: { id: string; email: string; name: string; accessToken?: string },
  id: string
) {
  const target = await getTeamMemberById(supabase, id);
  if (!target) {
    return {
      ok: false as const,
      status: 404,
      error: "Akun tidak ditemukan.",
    };
  }

  if (
    target.authUserId === actor.id ||
    target.email.toLowerCase() === actor.email.toLowerCase()
  ) {
    return {
      ok: false as const,
      status: 400,
      error: "Anda tidak dapat menghapus akun yang sedang digunakan login.",
    };
  }

  const allMembers = await listTeamMembers(supabase, false);
  const activeOwners = allMembers.filter(
    (m) => m.access === "Owner" && m.status === "Aktif"
  );
  if (target.access === "Owner" && activeOwners.length <= 1) {
    return {
      ok: false as const,
      status: 400,
      error: "Minimal harus ada 1 akun Owner yang aktif.",
    };
  }

  const adminClient = createAdminServerClient();
  if (target.authUserId) {
    if (adminClient) {
      await adminClient.auth.admin.deleteUser(target.authUserId);
    } else if (actor.accessToken) {
      const edgeRes = await invokeOfficeAdminEdge(
        {
          action: "delete_user",
          authUserId: target.authUserId,
        },
        actor.accessToken
      );
      if (!edgeRes.ok) {
        return {
          ok: false as const,
          status: edgeRes.status,
          error:
            edgeRes.error || "Gagal menghapus akun autentikasi di Supabase Auth.",
        };
      }
    }
  }

  await deleteTeamMemberRecord(adminClient ?? supabase, id);

  await appendActivityLog(supabase, {
    id: `act-user-del-${Date.now()}`,
    timestampLabel: formatAuditTimestamp(),
    actor: actor.name,
    module: "Manajemen Tim",
    summary: `Menghapus akun tim ${target.name} (${target.email})`,
  });

  return { ok: true as const, status: 200 };
}

export async function updateCurrentUserProfile(
  supabase: SupabaseClient,
  user: User,
  input: Partial<OfficeUserProfile>
): Promise<{ ok: boolean; profile?: OfficeUserProfile; member?: TeamMember }> {
  const email = (user.email || input.email || "").trim().toLowerCase();
  const existing = await getTeamMemberByAuthOrEmail(supabase, user.id, email);

  const nextProfile: OfficeUserProfile = {
    name: (input.name ?? existing?.name ?? "Admin Helvetecha").trim(),
    role: (input.role ?? existing?.role ?? "Administrator").trim(),
    email: existing?.email || email,
    phone: (input.phone ?? existing?.phone ?? "").trim(),
    department: (input.department ?? existing?.department ?? "").trim(),
    bio: (input.bio ?? existing?.bio ?? "").trim(),
    avatarUrl: (input.avatarUrl ?? existing?.avatarUrl ?? "").trim(),
    twoFactorEnabled:
      input.twoFactorEnabled ?? existing?.twoFactorEnabled ?? false,
    emailAlerts: input.emailAlerts ?? existing?.emailAlerts ?? true,
  };

  let member: TeamMember;
  if (existing) {
    member = await updateTeamMemberRecord(supabase, existing.id, {
      auth_user_id: user.id,
      name: nextProfile.name,
      role: nextProfile.role,
      phone: nextProfile.phone,
      department: nextProfile.department,
      bio: nextProfile.bio,
      avatar_url: nextProfile.avatarUrl,
      two_factor_enabled: nextProfile.twoFactorEnabled,
      email_alerts: nextProfile.emailAlerts,
    });
  } else {
    const all = await listTeamMembers(supabase, false);
    member = await createTeamMemberRecord(supabase, {
      id: `tm-${Date.now()}`,
      authUserId: user.id,
      sortOrder: all.length + 1,
      name: nextProfile.name,
      role: nextProfile.role,
      email,
      access: "Owner",
      status: "Aktif",
      phone: nextProfile.phone,
      department: nextProfile.department,
      bio: nextProfile.bio,
      avatarUrl: nextProfile.avatarUrl,
      twoFactorEnabled: nextProfile.twoFactorEnabled,
      emailAlerts: nextProfile.emailAlerts,
      emailVerified: true,
    });
  }

  // Sync Supabase Auth user_metadata cleanly
  await supabase.auth.updateUser({
    data: {
      full_name: nextProfile.name,
      role: nextProfile.role,
      avatar_url: nextProfile.avatarUrl,
      access: member.access,
    },
  });

  // Also keep site_settings.user_profile synced for instant CMS consistency
  try {
    const settings = await getSiteSettings(supabase);
    await upsertSiteSettings(supabase, {
      brand: settings.brand,
      hero: settings.hero,
      about: settings.about,
      legalDocs: settings.legalDocs,
      userProfile: nextProfile,
    });
  } catch {
    // Non-blocking fallback
  }

  await appendActivityLog(supabase, {
    id: `act-prof-${Date.now()}`,
    timestampLabel: formatAuditTimestamp(),
    actor: nextProfile.name,
    module: "Profil & Keamanan",
    summary: `Memperbarui profil & preferensi keamanan (2FA: ${nextProfile.twoFactorEnabled ? "Aktif" : "Nonaktif"})`,
  });

  return { ok: true, profile: nextProfile, member };
}
