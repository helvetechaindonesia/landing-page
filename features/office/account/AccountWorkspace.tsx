"use client";

import { useState } from "react";
import type {
  OfficeSessionInfo,
  OfficeUserProfile,
  SiteCMSData,
} from "@/domain/types";
import ActivityLogViewer from "./ActivityLogViewer";
import ProfileEditor from "./ProfileEditor";
import SessionSecurityEditor from "./SessionSecurityEditor";

interface AccountWorkspaceProps {
  cms: SiteCMSData;
  sessionInfo?: OfficeSessionInfo | null;
  onLogout: () => void;
  onPasswordChanged: () => void;
  onProfileSaved: () => Promise<void>;
  onNotify: (type: "ok" | "err", text: string) => void;
}

export default function AccountWorkspace({
  cms,
  sessionInfo,
  onLogout,
  onPasswordChanged,
  onProfileSaved,
  onNotify,
}: AccountWorkspaceProps) {
  const initialProfile: OfficeUserProfile = sessionInfo?.user
    ? {
        name: sessionInfo.user.fullName,
        role: sessionInfo.user.role,
        email: sessionInfo.user.email,
        phone: sessionInfo.user.phone || cms.userProfile.phone,
        department: sessionInfo.user.department || cms.userProfile.department,
        bio: sessionInfo.user.bio || cms.userProfile.bio,
        avatarUrl: sessionInfo.user.avatarUrl,
        twoFactorEnabled: sessionInfo.user.twoFactorEnabled,
        emailAlerts: sessionInfo.user.emailAlerts,
      }
    : cms.userProfile;

  const [profile, setProfile] = useState<OfficeUserProfile>(initialProfile);
  const [savingProfile, setSavingProfile] = useState(false);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };

      if (res.ok && json.ok) {
        await onProfileSaved();
        onNotify(
          "ok",
          `Profil tersimpan & tersinkron ke sidebar (2FA: ${profile.twoFactorEnabled ? "Aktif" : "Nonaktif"}).`
        );
      } else {
        onNotify("err", json.error || "Gagal menyimpan profil.");
      }
    } catch {
      onNotify("err", "Gagal terhubung ke server.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6">
      <ProfileEditor
        profile={profile}
        saving={savingProfile}
        onChange={setProfile}
        onSave={handleSaveProfile}
      />

      <SessionSecurityEditor
        fallbackEmail={profile.email}
        sessionInfo={sessionInfo}
        onLogout={onLogout}
        onPasswordChanged={onPasswordChanged}
      />

      <ActivityLogViewer logs={cms.activityLog} />
    </div>
  );
}
