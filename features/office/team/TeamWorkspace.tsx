"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import {
  OFFICE_ROLES,
  type OfficeRole,
  type TeamMember,
} from "@/domain/types";
import {
  FieldLabel,
  SaveButton,
  SectionCard,
  inputClass,
} from "@/features/office/shared/OfficeUI";
import CreateUserModal from "./CreateUserModal";

interface TeamWorkspaceProps {
  currentUserEmail?: string;
  onNotify: (type: "ok" | "err", text: string) => void;
  onRefreshCms: () => Promise<void>;
}

const ROLE_BADGE_CLASS: Record<OfficeRole, string> = {
  Owner: "bg-emerald-50 border-emerald-200 text-emerald-800",
  Product: "bg-zinc-900 border-zinc-900 text-white",
  Market: "bg-sky-50 border-sky-200 text-sky-800",
  Finance: "bg-amber-50 border-amber-200 text-amber-800",
};

export default function TeamWorkspace({
  currentUserEmail,
  onNotify,
  onRefreshCms,
}: TeamWorkspaceProps) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [adminKeyConfigured, setAdminKeyConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<"Semua" | OfficeRole>("Semua");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    role: string;
    access: OfficeRole;
    status: "Aktif" | "Nonaktif" | "Undangan";
    phone: string;
    department: string;
    twoFactorEnabled: boolean;
    newPassword: string;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as {
          ok: boolean;
          users: TeamMember[];
          adminKeyConfigured: boolean;
        };
        if (json.ok) {
          setMembers(json.users);
          setAdminKeyConfigured(json.adminKeyConfigured);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const openEdit = (member: TeamMember) => {
    if (editingId === member.id) {
      setEditingId(null);
      setEditDraft(null);
      return;
    }
    setEditingId(member.id);
    setEditDraft({
      name: member.name,
      role: member.role,
      access: member.access,
      status: member.status,
      phone: member.phone || "",
      department: member.department || "",
      twoFactorEnabled: Boolean(member.twoFactorEnabled),
      newPassword: "",
    });
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editDraft) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(editingId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editDraft),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (res.ok && json.ok) {
        onNotify("ok", `Data akun ${editDraft.name} berhasil diperbarui.`);
        setEditingId(null);
        setEditDraft(null);
        await Promise.all([loadUsers(), onRefreshCms()]);
      } else {
        onNotify("err", json.error || "Gagal memperbarui akun.");
      }
    } catch {
      onNotify("err", "Gagal terhubung ke server.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (member: TeamMember) => {
    if (
      !window.confirm(
        `Hapus akun ${member.name} (${member.email}) dari Helvetecha Office?`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${encodeURIComponent(member.id)}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (res.ok && json.ok) {
        onNotify("ok", `Akun ${member.name} berhasil dihapus.`);
        if (editingId === member.id) {
          setEditingId(null);
          setEditDraft(null);
        }
        await Promise.all([loadUsers(), onRefreshCms()]);
      } else {
        onNotify("err", json.error || "Gagal menghapus akun.");
      }
    } catch {
      onNotify("err", "Gagal terhubung ke server.");
    }
  };

  const visibleMembers = members.filter((m) => {
    const matchRole = roleFilter === "Semua" || m.access === roleFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  return (
    <div className="space-y-6">
      {!adminKeyConfigured && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">
              SUPABASE_SERVICE_ROLE_KEY belum diisi di .env.local
            </p>
            <p className="text-amber-800/90">
              Untuk membuat akun login asli di Supabase Auth (Tambah User &amp;
              Reset Password), salin <code>service_role</code> key dari
              Dashboard Supabase → Settings → API Keys lalu tambahkan ke{" "}
              <code>.env.local</code>.
            </p>
          </div>
        </div>
      )}

      <SectionCard
        title="Manajemen User & Role Tim"
        description="Tambah, ubah, dan kelola akun login Helvetecha Office dengan role Owner, Product, Market, dan Finance."
        action={
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah User Baru</span>
          </button>
        }
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["Semua", ...OFFICE_ROLES] as const).map((r) => {
              const count =
                r === "Semua"
                  ? members.length
                  : members.filter((m) => m.access === r).length;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    roleFilter === r
                      ? "bg-zinc-900 text-white"
                      : "bg-[#F4F4F2] text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {r} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email..."
              className="w-full pl-9 pr-3.5 py-2 rounded-full bg-[#F7F7F5] border border-zinc-200/90 text-xs text-zinc-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memuat daftar tim...</span>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
            {visibleMembers.map((member) => {
              const isEditing = editingId === member.id && editDraft !== null;
              const isSelf =
                Boolean(currentUserEmail) &&
                member.email.toLowerCase() === currentUserEmail?.toLowerCase();
              const initials = member.name
                .split(" ")
                .filter(Boolean)
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div key={member.id}>
                  <div
                    className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      isEditing ? "bg-[#F7F7F5]" : "hover:bg-[#FAFAF8]"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="relative w-11 h-11 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden border border-zinc-200">
                        {member.avatarUrl ? (
                          <Image
                            src={member.avatarUrl}
                            alt={member.name}
                            fill
                            unoptimized
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : (
                          <span>{initials}</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-zinc-900 truncate">
                            {member.name}
                          </p>
                          <span
                            className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${ROLE_BADGE_CLASS[member.access]}`}
                          >
                            {member.access}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              member.status === "Aktif"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {member.status}
                          </span>
                          {member.twoFactorEnabled && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-zinc-600 bg-[#F4F4F2] px-2 py-0.5 rounded-full">
                              <Shield className="w-3 h-3 text-emerald-600" />
                              2FA
                            </span>
                          )}
                          {isSelf && (
                            <span className="font-mono text-[10px] text-zinc-400">
                              (Anda)
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-zinc-500">
                          <span className="inline-flex items-center gap-1">
                            {member.email}
                            {member.emailVerified && (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            )}
                          </span>
                          <span>·</span>
                          <span>{member.role}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-14 sm:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(member)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          isEditing
                            ? "bg-zinc-900 text-white"
                            : "bg-[#F4F4F2] hover:bg-zinc-200/80 text-zinc-800"
                        }`}
                      >
                        {isEditing ? (
                          <>
                            <X className="w-3.5 h-3.5" />
                            <span>Tutup</span>
                          </>
                        ) : (
                          <>
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </>
                        )}
                      </button>

                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(member)}
                          aria-label="Hapus akun"
                          className="p-2 rounded-full text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && editDraft && (
                    <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <FieldLabel label="Nama Lengkap" />
                          <input
                            type="text"
                            value={editDraft.name}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                name: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <FieldLabel label="Jabatan" />
                          <input
                            type="text"
                            value={editDraft.role}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                role: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <FieldLabel label="Role Akses" />
                          <select
                            value={editDraft.access}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                access: e.target.value as OfficeRole,
                              })
                            }
                            className={inputClass}
                          >
                            {OFFICE_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <FieldLabel label="Status Akun" />
                          <select
                            value={editDraft.status}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                status: e.target.value as
                                  | "Aktif"
                                  | "Nonaktif"
                                  | "Undangan",
                              })
                            }
                            className={inputClass}
                          >
                            <option value="Aktif">Aktif</option>
                            <option value="Nonaktif">Nonaktif</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <div>
                          <FieldLabel label="Departemen" />
                          <input
                            type="text"
                            value={editDraft.department}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                department: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <FieldLabel
                            label="Reset Kata Sandi (Opsional)"
                            hint="Kosongkan jika tidak diganti"
                          />
                          <input
                            type="password"
                            value={editDraft.newPassword}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                newPassword: e.target.value,
                              })
                            }
                            placeholder="Min. 8 karakter"
                            className={inputClass}
                          />
                        </div>
                        <label className="flex items-center justify-between gap-3 rounded-xl bg-white border border-zinc-200 px-3.5 py-2.5 cursor-pointer">
                          <span className="text-xs font-semibold text-zinc-800">
                            Wajib 2FA Email
                          </span>
                          <input
                            type="checkbox"
                            checked={editDraft.twoFactorEnabled}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                twoFactorEnabled: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-emerald-600 cursor-pointer"
                          />
                        </label>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-zinc-200/70">
                        <SaveButton
                          onClick={() => void handleSaveEdit()}
                          saving={savingEdit}
                          label="Simpan Perubahan User"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {showCreateModal && (
        <CreateUserModal
          onClose={() => setShowCreateModal(false)}
          onCreated={async () => {
            onNotify(
              "ok",
              "User baru berhasil diverifikasi dan ditambahkan ke Helvetecha Office."
            );
            await Promise.all([loadUsers(), onRefreshCms()]);
          }}
        />
      )}
    </div>
  );
}
