"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { supabaseBrowser } from "@/database/client";
import { DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { SiteCMSData } from "@/domain/types";

interface CMSContextValue {
  cms: SiteCMSData;
  isHydrated: boolean;
  saving: boolean;
  refreshCms: () => Promise<void>;
  saveCms: (
    next: Partial<SiteCMSData>,
    logEntry?: { module: string; summary: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  resetCms: () => Promise<{ ok: boolean; error?: string }>;
}

const CMSContext = createContext<CMSContextValue>({
  cms: DEFAULT_CMS_DATA,
  isHydrated: false,
  saving: false,
  refreshCms: async () => {},
  saveCms: async () => ({ ok: false }),
  resetCms: async () => ({ ok: false }),
});

export function CMSProvider({ children }: { children: React.ReactNode }) {
  const [cms, setCms] = useState<SiteCMSData>(DEFAULT_CMS_DATA);
  const [isHydrated, setIsHydrated] = useState(false);
  const [saving, setSaving] = useState(false);

  const refreshCms = useCallback(async () => {
    try {
      const res = await fetch("/api/cms", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as SiteCMSData;
        setCms(data);
      }
    } catch {
      // Fall back gracefully to defaults if API unavailable
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    void refreshCms();

    const channel = supabaseBrowser
      .channel("helvetecha-site-cms-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB_TABLES.SITE_SETTINGS },
        () => {
          void refreshCms();
        }
      )
      .subscribe();

    return () => {
      void supabaseBrowser.removeChannel(channel);
    };
  }, [refreshCms]);

  const saveCms = useCallback(
    async (
      next: Partial<SiteCMSData>,
      logEntry?: { module: string; summary: string }
    ) => {
      setSaving(true);
      try {
        const now = new Date();
        const formatted =
          now.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }) +
          " · " +
          now.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          });

        const payload: Partial<SiteCMSData> = { ...next };

        if (logEntry) {
          payload.activityLog = [
            {
              id: `act-${Date.now()}`,
              timestamp: formatted,
              actor: cms.userProfile.name || "Admin Helvetecha",
              module: logEntry.module,
              summary: logEntry.summary,
            },
            ...(next.activityLog ?? cms.activityLog),
          ].slice(0, 20);
        }

        const res = await fetch("/api/cms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as {
          ok: boolean;
          data?: SiteCMSData;
          error?: string;
        };
        if (json.ok && json.data) {
          setCms(json.data);
          return { ok: true };
        }
        return { ok: false, error: json.error || "Gagal menyimpan." };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error ? err.message : "Gagal terhubung ke server.",
        };
      } finally {
        setSaving(false);
      }
    },
    [cms.activityLog, cms.userProfile.name]
  );

  const resetCms = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: SiteCMSData;
        error?: string;
      };
      if (json.ok && json.data) {
        setCms(json.data);
        return { ok: true };
      }
      return { ok: false, error: json.error || "Gagal mereset." };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal terhubung ke server.",
      };
    } finally {
      setSaving(false);
    }
  }, []);

  return (
    <CMSContext.Provider
      value={{ cms, isHydrated, saving, refreshCms, saveCms, resetCms }}
    >
      {children}
    </CMSContext.Provider>
  );
}

export function useSiteCMS() {
  return useContext(CMSContext);
}
