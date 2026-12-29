"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/database/client";
import { DB_TABLES } from "@/database/tables";
import type { OfficeSessionInfo } from "@/domain/types";

function getOfficeLoginPath(notice?: string): string {
  const isOfficeHost =
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("office.");
  const base = isOfficeHost ? "/login" : "/office/login";
  return notice ? `${base}?notice=${encodeURIComponent(notice)}` : base;
}

export function useOfficeSession() {
  const [sessionInfo, setSessionInfo] = useState<OfficeSessionInfo | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [kickedNotice, setKickedNotice] = useState<string | null>(null);
  const redirectingRef = useRef(false);

  const redirectToLogin = useCallback((notice?: string) => {
    if (redirectingRef.current || typeof window === "undefined") return;
    redirectingRef.current = true;
    window.location.assign(getOfficeLoginPath(notice));
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as OfficeSessionInfo;
      setSessionInfo(json);

      if (json.sessionReplaced) {
        setKickedNotice(
          "Sesi Anda diakhiri otomatis karena akun ini masuk dari perangkat lain (batas 1 perangkat aktif)."
        );
        setTimeout(() => redirectToLogin("session_replaced"), 2200);
      }
    } catch {
      // Keep previous session state on transient network errors
    } finally {
      setLoading(false);
    }
  }, [redirectToLogin]);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      void refreshSession();
    }, 0);

    const handleFocus = () => {
      void refreshSession();
    };
    window.addEventListener("focus", handleFocus);

    // Lightweight periodic heartbeat for single-device session enforcement
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshSession();
      }
    }, 12000);

    // Realtime subscription on user_sessions for instant cross-device detection
    const channel = supabaseBrowser
      .channel("helvetecha-office-single-device")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB_TABLES.USER_SESSIONS },
        () => {
          void refreshSession();
        }
      )
      .subscribe();

    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener("focus", handleFocus);
      window.clearInterval(interval);
      void supabaseBrowser.removeChannel(channel);
    };
  }, [refreshSession]);

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      redirectToLogin();
    }
  }, [redirectToLogin]);

  return {
    sessionInfo,
    loading,
    loggingOut,
    kickedNotice,
    refreshSession,
    logout,
    redirectToLogin,
  };
}
