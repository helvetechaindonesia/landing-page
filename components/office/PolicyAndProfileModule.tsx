"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Cookie,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import type {
  LegalDocsCMS,
  OfficeUserProfile,
  SiteCMSData,
  TeamMember,
} from "@/lib/cms-types";
import type { PartnershipPrinciple } from "@/lib/helvetecha-data";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/components/office/OfficeUI";

export interface OfficeSessionInfo {
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    lastSignInAt: string | null;
  } | null;
  session: {
    expiresAt: string | null;
    rememberMe: boolean;
    maxAgeLabel: string;
    cookiePolicy: string;
  } | null;
}

interface ModuleProps {
  cms: SiteCMSData;
  saving: boolean;
  onSave: (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => void;
}

interface ProfileModuleProps extends ModuleProps {
  sessionInfo?: OfficeSessionInfo | null;
  onLogout?: () => void;
}

export function PolicyAndLegalModule({ cms, saving, onSave }: ModuleProps) {
  const [principles, setPrinciples] = useState<PartnershipPrinciple[]>(
    cms.principles
  );
  const [legalDocs, setLegalDocs] = useState<LegalDocsCMS>(cms.legalDocs);
  const [editingIdx, setEditingIdx] = useState<number | null>(0);

  const updatePrinciple = (
    idx: number,
    patch: Partial<PartnershipPrinciple>
  ) => {
    setPrinciples((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, ...patch } : p))
    );
  };

  const updateNote = (pIdx: number, noteIdx: number, value: string) => {
    setPrinciples((prev) =>
      prev.map((p, i) =>
        i === pIdx
          ? {
              ...p,
              notes: (p.notes || []).map((n, j) => (j === noteIdx ? value : n)),
            }
          : p
      )
    );
  };

  const addNote = (pIdx: number) => {
    setPrinciples((prev) =>
      prev.map((p, i) =>
        i === pIdx ? { ...p, notes: [...(p.notes || []), ""] } : p
      )
    );
  };

  const removeNote = (pIdx: number, noteIdx: number) => {
    setPrinciples((prev) =>
      prev.map((p, i) =>
        i === pIdx
          ? { ...p, notes: (p.notes || []).filter((_, j) => j !== noteIdx) }
          : p
      )
    );
  };

  const addPrinciple = () => {
    const nextIdx = principles.length;
    setPrinciples((prev) => [
      ...prev,
      {
        index: String(prev.length + 1).padStart(2, "0"),
        title: "Prinsip Kebijakan Baru",
        icon: "check",
        content: "Penjelasan prinsip kerja dan etika baru.",
        notes: [],
      },
    ]);
    setEditingIdx(nextIdx);
  };

  const deletePrinciple = (idx: number) => {
    if (principles.length <= 1) return;
    setPrinciples((prev) => prev.filter((_, i) => i !== idx));
    if (editingIdx === idx) setEditingIdx(null);
    else if (editingIdx !== null && editingIdx > idx) {
      setEditingIdx(editingIdx - 1);
    }
  };

  const handleSave = (closeEditor = false) => {
    const cleaned = principles.map((p, i) => ({
      ...p,
      index: String(i + 1).padStart(2, "0"),
      notes: (p.notes || []).map((n) => n.trim()).filter(Boolean),
    }));
    setPrinciples(cleaned);
    onSave(
      { principles: cleaned, legalDocs },
      {
        module: "Kebijakan & Legal",
        summary: `Memperbarui ${cleaned.length} kartu kebijakan & metadata dokumen hukum`,
      }
    );
    if (closeEditor) setEditingIdx(null);
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Kartu Prinsip & Kebijakan Kemitraan"
        description="Klik Edit pada salah satu prinsip untuk mengatur judul, ringkasan, dan catatan pembeda per lisensi secara lega."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addPrinciple}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Prinsip</span>
            </button>
            <SaveButton onClick={() => handleSave(false)} saving={saving} />
          </div>
        }
      >
        <div className="rounded-2xl border border-zinc-200/90 divide-y divide-zinc-200/80 overflow-hidden bg-white">
          {principles.map((p, idx) => {
            const isEditing = editingIdx === idx;
            const noteCount = (p.notes || []).filter((n) => n.trim()).length;

            return (
              <div key={`${p.index}-${idx}`}>
                {/* Compact Scannable Summary Row */}
                <div
                  className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    isEditing ? "bg-[#F7F7F5]" : "hover:bg-[#FAFAF8]"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="font-mono text-xs font-semibold text-zinc-400 pt-0.5 w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-zinc-900">
                          {p.title}
                        </p>
                        {noteCount > 0 && (
                          <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800">
                            {noteCount} catatan lisensi
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                        {p.content}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingIdx(isEditing ? null : idx)}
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

                    {principles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deletePrinciple(idx)}
                        aria-label="Hapus kebijakan"
                        className="p-1.5 rounded-full text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Spacious Full-Width Inline Editor */}
                {isEditing && (
                  <div className="px-5 sm:px-7 py-5 bg-[#F7F7F5] border-t border-zinc-200/80 space-y-4">
                    <div>
                      <FieldLabel label="Judul Prinsip & Kebijakan" />
                      <input
                        type="text"
                        value={p.title}
                        onChange={(e) =>
                          updatePrinciple(idx, { title: e.target.value })
                        }
                        className={`${inputClass} font-semibold`}
                        placeholder="Judul Kebijakan"
                      />
                    </div>

                    <div>
                      <FieldLabel label="Ringkasan Utama" />
                      <textarea
                        rows={3}
                        value={p.content}
                        onChange={(e) =>
                          updatePrinciple(idx, { content: e.target.value })
                        }
                        className={textareaClass}
                      />
                    </div>

                    {/* Individual Notes List (No cramped newline textarea) */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <FieldLabel
                          label="Catatan Pembeda Jenis Produk / Lisensi"
                          hint="Opsional"
                        />
                        <button
                          type="button"
                          onClick={() => addNote(idx)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-zinc-200 hover:border-emerald-600 text-xs font-semibold text-zinc-700 hover:text-emerald-700 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah Catatan</span>
                        </button>
                      </div>

                      {(p.notes || []).length === 0 ? (
                        <p className="text-xs text-zinc-400 italic">
                          Belum ada catatan pembeda per jenis lisensi. Klik
                          &ldquo;Tambah Catatan&rdquo; jika diperlukan.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {(p.notes || []).map((note, noteIdx) => (
                            <div
                              key={`${p.index}-note-${noteIdx}`}
                              className="flex items-center gap-2"
                            >
                              <span className="font-mono text-[11px] text-zinc-400 w-5 text-right shrink-0">
                                {String(noteIdx + 1).padStart(2, "0")}
                              </span>
                              <input
                                type="text"
                                value={note}
                                onChange={(e) =>
                                  updateNote(idx, noteIdx, e.target.value)
                                }
                                placeholder="Contoh: Ordo (SaaS Murni — Anise & Clove): ..."
                                className={inputClass}
                              />
                              <button
                                type="button"
                                onClick={() => removeNote(idx, noteIdx)}
                                aria-label="Hapus catatan"
                                className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end pt-2 border-t border-zinc-200/70">
                      <SaveButton
                        onClick={() => handleSave(true)}
                        saving={saving}
                        label="Simpan & Tutup"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard
        title="Dokumen Hukum Resmi (Terms, Privacy, SLA)"
        description="Atur parameter resmi badan hukum, tanggal berlaku, dan SLA teknis."
        action={<SaveButton onClick={() => handleSave(false)} saving={saving} />}
      >
        <div className="flex flex-wrap gap-2 pb-2">
          <Link
            href="/terms"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F4F2] hover:bg-emerald-50 border border-zinc-200 text-xs font-semibold text-zinc-800 hover:text-emerald-800 transition-colors"
          >
            <span>Lihat /terms</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/privacy"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F4F2] hover:bg-emerald-50 border border-zinc-200 text-xs font-semibold text-zinc-800 hover:text-emerald-800 transition-colors"
          >
            <span>Lihat /privacy</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/sla"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F4F2] hover:bg-emerald-50 border border-zinc-200 text-xs font-semibold text-zinc-800 hover:text-emerald-800 transition-colors"
          >
            <span>Lihat /sla</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Tanggal Berlaku Efektif" />
            <input
              type="text"
              value={legalDocs.effectiveDate}
              onChange={(e) =>
                setLegalDocs({ ...legalDocs, effectiveDate: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Target Uptime SLA" />
            <input
              type="text"
              value={legalDocs.slaUptime}
              onChange={(e) =>
                setLegalDocs({ ...legalDocs, slaUptime: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel label="Waktu Respon P1 (Kritis)" />
            <input
              type="text"
              value={legalDocs.slaP1Response}
              onChange={(e) =>
                setLegalDocs({ ...legalDocs, slaP1Response: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Waktu Respon P2 (Mayor)" />
            <input
              type="text"
              value={legalDocs.slaP2Response}
              onChange={(e) =>
                setLegalDocs({ ...legalDocs, slaP2Response: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Waktu Respon P3 (Minor)" />
            <input
              type="text"
              value={legalDocs.slaP3Response}
              onChange={(e) =>
                setLegalDocs({ ...legalDocs, slaP3Response: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <FieldLabel label="Deklarasi Resmi Badan Hukum (Terms of Service)" />
          <textarea
            rows={3}
            value={legalDocs.termsDeclaration}
            onChange={(e) =>
              setLegalDocs({ ...legalDocs, termsDeclaration: e.target.value })
            }
            className={textareaClass}
          />
        </div>

        <div>
          <FieldLabel label="Ringkasan Pengendali Data (Privacy Policy · UU PDP)" />
          <textarea
            rows={2}
            value={legalDocs.privacySummary}
            onChange={(e) =>
              setLegalDocs({ ...legalDocs, privacySummary: e.target.value })
            }
            className={textareaClass}
          />
        </div>
      </SectionCard>
    </div>
  );
}

export function UserProfileModule({
  cms,
  saving,
  onSave,
  sessionInfo,
  onLogout,
}: ProfileModuleProps) {
  const [profile, setProfile] = useState<OfficeUserProfile>(cms.userProfile);
  const [team, setTeam] = useState<TeamMember[]>(cms.teamMembers);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdFeedback(null);

    if (newPassword.length < 8) {
      setPwdFeedback({
        type: "err",
        text: "Kata sandi baru minimal 8 karakter.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdFeedback({
        type: "err",
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setPwdLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };

      if (res.ok && json.ok) {
        setPwdFeedback({
          type: "ok",
          text: json.message || "Kata sandi berhasil diperbarui.",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPwdFeedback({
          type: "err",
          text: json.error || "Gagal memperbarui kata sandi.",
        });
      }
    } catch {
      setPwdFeedback({
        type: "err",
        text: "Tidak dapat terhubung ke server autentikasi.",
      });
    } finally {
      setPwdLoading(false);
    }
  };

  const addMember = () => {
    setTeam((prev) => [
      ...prev,
      {
        id: `tm-${Date.now()}`,
        name: "Anggota Tim Baru",
        role: "Content & Operations",
        email: "tim@helvetecha.com",
        access: "Editor",
        status: "Aktif",
      },
    ]);
  };

  const updateMember = (id: string, patch: Partial<TeamMember>) => {
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const deleteMember = (id: string) => {
    if (team.length <= 1) return;
    setTeam((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSave = () => {
    onSave(
      { userProfile: profile, teamMembers: team },
      {
        module: "Profil & Tim",
        summary: `Memperbarui profil ${profile.name} dan hak akses ${team.length} anggota tim`,
      }
    );
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Profil Administrator Office"
        description="Identitas pengelola aktif, preferensi keamanan, dan foto profil."
        action={<SaveButton onClick={handleSave} saving={saving} />}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-4 border-b border-zinc-100">
          <div className="relative w-20 h-20 rounded-full bg-emerald-600 text-white font-black text-2xl flex items-center justify-center overflow-hidden border-2 border-white shadow-md shrink-0">
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt={profile.name}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <span>
                {profile.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
          </div>
          <div className="space-y-2">
            <div>
              <h4 className="text-lg font-bold text-zinc-900">
                {profile.name}
              </h4>
              <p className="text-xs text-emerald-700 font-semibold">
                {profile.role}
              </p>
            </div>
            <FileUploadButton
              accept="image/png,image/jpeg,image/webp"
              label="Ganti Foto Profil"
              onUploaded={(url) => setProfile({ ...profile, avatarUrl: url })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel label="Nama Lengkap" />
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Jabatan / Role" />
            <input
              type="text"
              value={profile.role}
              onChange={(e) => setProfile({ ...profile, role: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Email Akun" />
            <input
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel label="Nomor WhatsApp" />
            <input
              type="text"
              value={profile.phone}
              onChange={(e) =>
                setProfile({ ...profile, phone: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <FieldLabel label="Departemen / Divisi" />
            <input
              type="text"
              value={profile.department}
              onChange={(e) =>
                setProfile({ ...profile, department: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <FieldLabel label="Bio Singkat" />
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className={textareaClass}
            />
          </div>
        </div>

        {/* Security & Notification Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 cursor-pointer">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-emerald-700" />
              <div>
                <p className="text-xs font-bold text-zinc-900">
                  Verifikasi 2 Langkah (2FA)
                </p>
                <p className="text-[11px] text-zinc-500">
                  Perlindungan ekstra akses Helvetecha Office
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile.twoFactorEnabled}
              onChange={(e) =>
                setProfile({ ...profile, twoFactorEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-600 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 cursor-pointer">
            <div className="flex items-center gap-3">
              <UserCheck className="w-5 h-5 text-emerald-700" />
              <div>
                <p className="text-xs font-bold text-zinc-900">
                  Notifikasi Perubahan CMS
                </p>
                <p className="text-[11px] text-zinc-500">
                  Kirim ringkasan saat konten dipublikasikan
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={profile.emailAlerts}
              onChange={(e) =>
                setProfile({ ...profile, emailAlerts: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-600 cursor-pointer"
            />
          </label>
        </div>
      </SectionCard>

      <SectionCard
        title="Keamanan Sesi, Cookie & Kata Sandi"
        description="Status sesi Supabase Auth aktif, kebijakan cookie HttpOnly, dan pembaruan kata sandi akun."
        action={
          onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-zinc-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Akhiri Sesi</span>
            </button>
          ) : undefined
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              Akun Terautentikasi
            </p>
            <p className="text-xs sm:text-sm font-bold text-zinc-900 mt-1 truncate">
              {sessionInfo?.user?.email || profile.email}
            </p>
            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              ● Sesi Terverifikasi Server
            </p>
          </div>

          <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 flex items-center gap-1.5">
              <Cookie className="w-3 h-3 text-emerald-700" />
              <span>Masa Berlaku Cookie</span>
            </p>
            <p className="text-xs sm:text-sm font-bold text-zinc-900 mt-1">
              {sessionInfo?.session?.maxAgeLabel || "HttpOnly Aktif"}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              {sessionInfo?.session?.cookiePolicy || "HttpOnly · SameSite=Lax"}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 flex items-center gap-1.5">
              <KeyRound className="w-3 h-3 text-emerald-700" />
              <span>Login Terakhir</span>
            </p>
            <p className="text-xs sm:text-sm font-bold text-zinc-900 mt-1">
              {sessionInfo?.user?.lastSignInAt
                ? new Date(sessionInfo.user.lastSignInAt).toLocaleString(
                    "id-ID",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )
                : "Sesi aktif saat ini"}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              RLS Write Guard Aktif
            </p>
          </div>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="pt-4 border-t border-zinc-100 space-y-4"
        >
          <div>
            <h4 className="text-sm font-bold text-zinc-900">
              Ubah Kata Sandi Akun
            </h4>
            <p className="text-xs text-zinc-500 mt-0.5">
              Ganti kata sandi secara berkala untuk menjaga keamanan akses
              Helvetecha Office.
            </p>
          </div>

          {pwdFeedback && (
            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                pwdFeedback.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border border-rose-200 text-rose-800"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{pwdFeedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <FieldLabel label="Kata Sandi Saat Ini" />
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label="Kata Sandi Baru" hint="Min. 8 karakter" />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel label="Konfirmasi Kata Sandi" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pwdLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-emerald-700 disabled:bg-zinc-400 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>
                {pwdLoading ? "Memperbarui..." : "Perbarui Kata Sandi"}
              </span>
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard
        title="Tim & Hak Akses Office"
        description="Kelola anggota tim yang memiliki akses ke office.localhost."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addMember}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-zinc-300 hover:border-emerald-600 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Anggota</span>
            </button>
            <SaveButton onClick={handleSave} saving={saving} />
          </div>
        }
      >
        <div className="space-y-3">
          {team.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={member.name}
                  onChange={(e) =>
                    updateMember(member.id, { name: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Nama"
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={member.role}
                  onChange={(e) =>
                    updateMember(member.id, { role: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Jabatan"
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="email"
                  value={member.email}
                  onChange={(e) =>
                    updateMember(member.id, { email: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Email"
                />
              </div>
              <div className="md:col-span-2">
                <select
                  value={member.access}
                  onChange={(e) =>
                    updateMember(member.id, {
                      access: e.target.value as TeamMember["access"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="Owner">Owner</option>
                  <option value="Admin">Admin</option>
                  <option value="Editor">Editor</option>
                </select>
              </div>
              <div className="md:col-span-1 flex justify-end">
                {team.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteMember(member.id)}
                    aria-label="Hapus anggota"
                    className="p-2 text-zinc-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Log Aktivitas CMS Terbaru"
        description="Riwayat pembaruan konten yang dipublikasikan ke situs Helvetecha."
      >
        <div className="divide-y divide-zinc-100">
          {cms.activityLog.map((log) => (
            <div
              key={log.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {log.summary}
                </p>
                <p className="text-xs text-zinc-500">
                  {log.actor} ·{" "}
                  <span className="text-emerald-700 font-medium">
                    {log.module}
                  </span>
                </p>
              </div>
              <span className="font-mono text-[11px] text-zinc-400 shrink-0">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
