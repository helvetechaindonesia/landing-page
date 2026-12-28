"use client";

import Image from "next/image";
import { Shield, UserCheck } from "lucide-react";
import type { OfficeUserProfile } from "@/domain/types";
import {
  FieldLabel,
  FileUploadButton,
  SaveButton,
  SectionCard,
  inputClass,
  textareaClass,
} from "@/features/office/shared/OfficeUI";

interface ProfileEditorProps {
  profile: OfficeUserProfile;
  saving: boolean;
  onChange: (next: OfficeUserProfile) => void;
  onSave: () => void;
}

export default function ProfileEditor({
  profile,
  saving,
  onChange,
  onSave,
}: ProfileEditorProps) {
  return (
    <SectionCard
      title="Profil Akun Saya"
      description="Foto profil, nama, jabatan, dan pengaturan verifikasi 2 langkah langsung tersinkron ke sidebar dan sistem login."
      action={<SaveButton onClick={onSave} saving={saving} />}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-4 border-b border-zinc-100">
        <div className="relative w-20 h-20 rounded-full bg-emerald-600 text-white font-black text-2xl flex items-center justify-center overflow-hidden border-2 border-white shadow-md shrink-0">
          {profile.avatarUrl ? (
            <Image
              key={profile.avatarUrl}
              src={profile.avatarUrl}
              alt={profile.name}
              fill
              unoptimized
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <span>
              {(profile.name || "HV")
                .split(" ")
                .filter(Boolean)
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
          )}
        </div>
        <div className="space-y-2">
          <div>
            <h4 className="text-lg font-bold text-zinc-900">{profile.name}</h4>
            <p className="text-xs text-emerald-700 font-semibold">
              {profile.role}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <FileUploadButton
              accept="image/png,image/jpeg,image/webp"
              label="Ganti Foto Profil"
              onUploaded={(url) => onChange({ ...profile, avatarUrl: url })}
            />
            {profile.avatarUrl && (
              <button
                type="button"
                onClick={() => onChange({ ...profile, avatarUrl: "" })}
                className="px-3 py-2 rounded-xl bg-[#F4F4F2] hover:bg-rose-50 text-xs font-semibold text-zinc-600 hover:text-rose-700 transition-colors cursor-pointer"
              >
                Hapus Foto
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <FieldLabel label="Nama Lengkap" />
          <input
            type="text"
            value={profile.name}
            onChange={(e) => onChange({ ...profile, name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel label="Jabatan / Role" />
          <input
            type="text"
            value={profile.role}
            onChange={(e) => onChange({ ...profile, role: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <FieldLabel
            label="Email Akun (Penerima Kode 2FA)"
            hint="Terikat ke autentikasi login"
          />
          <input
            type="email"
            value={profile.email}
            readOnly
            className={`${inputClass} opacity-75 cursor-not-allowed`}
          />
        </div>
        <div>
          <FieldLabel label="Nomor WhatsApp" />
          <input
            type="text"
            value={profile.phone}
            onChange={(e) => onChange({ ...profile, phone: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <FieldLabel label="Departemen / Divisi" />
          <input
            type="text"
            value={profile.department}
            onChange={(e) =>
              onChange({ ...profile, department: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div className="md:col-span-2">
          <FieldLabel label="Bio Singkat" />
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => onChange({ ...profile, bio: e.target.value })}
            className={textareaClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 cursor-pointer">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <p className="text-xs font-bold text-zinc-900">
                Verifikasi 2 Langkah via Email (2FA)
              </p>
              <p className="text-[11px] text-zinc-500">
                Wajib masukkan kode 6 digit yang dikirim ke{" "}
                <span className="font-medium text-zinc-700">
                  {profile.email}
                </span>{" "}
                setiap kali login
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={profile.twoFactorEnabled}
            onChange={(e) =>
              onChange({ ...profile, twoFactorEnabled: e.target.checked })
            }
            className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 p-4 cursor-pointer">
          <div className="flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-emerald-700 shrink-0" />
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
              onChange({ ...profile, emailAlerts: e.target.checked })
            }
            className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
          />
        </label>
      </div>
    </SectionCard>
  );
}
