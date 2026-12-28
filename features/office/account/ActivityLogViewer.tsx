"use client";

import type { ActivityLogItem } from "@/domain/types";
import { SectionCard } from "@/features/office/shared/OfficeUI";

interface ActivityLogViewerProps {
  logs: ActivityLogItem[];
}

export default function ActivityLogViewer({ logs }: ActivityLogViewerProps) {
  return (
    <SectionCard
      title="Log Aktivitas CMS Terbaru"
      description="Riwayat pembaruan konten dan keamanan sesi yang tercatat di Helvetecha Office."
    >
      <div className="divide-y divide-zinc-100">
        {logs.map((log) => (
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
  );
}
