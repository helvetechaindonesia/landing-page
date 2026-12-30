"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { BrandIdentityCMS, HeroCMS, SiteCMSData } from "@/domain/types";

export interface ShellCmsSnapshot {
  updatedAt: string;
  brand: BrandIdentityCMS;
  hero: HeroCMS;
}

interface CMSContextValue {
  cms: SiteCMSData;
  isHydrated: boolean;
  saving: boolean;
  refreshCms: () => Promise<void>;
  ensureFullCms: () => Promise<void>;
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
  ensureFullCms: async () => {},
  saveCms: async () => ({ ok: false }),
  resetCms: async () => ({ ok: false }),
});

export function CMSProvider({
  initialCms,
  initialShell,
  children,
}: {
  initialCms?: SiteCMSData;
  initialShell?: ShellCmsSnapshot;
  children: React.ReactNode;
}) {
  const [cms, setCms] = useState<SiteCMSData>(() => {
    if (initialCms) return initialCms;
    if (initialShell) {
      return {
        ...DEFAULT_CMS_DATA,
        updatedAt: initialShell.updatedAt,
        brand: initialShell.brand,
        hero: initialShell.hero,
      };
    }
    return DEFAULT_CMS_DATA;
  });
  const [isHydrated, setIsHydrated] = useState(
    Boolean(initialCms || initialShell)
  );
  const [saving, setSaving] = useState(false);
  const fullLoadedRef = useRef(Boolean(initialCms));
  const inflightRef = useRef<Promise<void> | null>(null);
  const versionRef = useRef<string>(
    initialCms?.updatedAt || initialShell?.updatedAt || ""
  );

  useEffect(() => {
    const incomingVersion =
      initialCms?.updatedAt || initialShell?.updatedAt || "";
    if (incomingVersion && incomingVersion !== versionRef.current) {
      versionRef.current = incomingVersion;
      if (!initialCms) {
        fullLoadedRef.current = false;
      }
    }
  }, [initialCms, initialShell]);

  const refreshCms = useCallback(async () => {
    try {
      const res = await fetch("/api/cms", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as SiteCMSData;
        setCms(data);
        versionRef.current = data.updatedAt || "";
        fullLoadedRef.current = true;
      }
    } catch {
      // Fall back gracefully to server-hydrated / default data
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const ensureFullCms = useCallback(async () => {
    if (fullLoadedRef.current) return;
    if (inflightRef.current) return inflightRef.current;

    const promise = (async () => {
      try {
        const version = versionRef.current;
        const endpoint = version
          ? `/api/cms?v=${encodeURIComponent(version)}`
          : "/api/cms";
        const res = await fetch(
          endpoint,
          version ? undefined : { cache: "no-store" }
        );
        if (res.ok) {
          const data = (await res.json()) as SiteCMSData;
          setCms(data);
          versionRef.current = data.updatedAt || version;
          fullLoadedRef.current = true;
        }
      } catch {
        // Keep current hydrated data on transient network errors
      } finally {
        inflightRef.current = null;
        setIsHydrated(true);
      }
    })();

    inflightRef.current = promise;
    return promise;
  }, []);

  useEffect(() => {
    if (initialCms || initialShell) return;
    const timer = window.setTimeout(() => {
      void refreshCms();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialCms, initialShell, refreshCms]);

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
      value={{
        cms,
        isHydrated,
        saving,
        refreshCms,
        ensureFullCms,
        saveCms,
        resetCms,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
}

export function useSiteCMS() {
  return useContext(CMSContext);
}
