"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  PenSquare,
  RefreshCw,
  Reply,
  Search,
  Send,
  Star,
  Trash2,
} from "lucide-react";
import { supabaseBrowser } from "@/database/client";
import { DB_TABLES } from "@/database/tables";
import type {
  EmailTransportStatus,
  OfficeEmailFolder,
  OfficeEmailMessage,
} from "@/domain/types";
import { textareaClass } from "@/features/office/shared/OfficeUI";
import ComposeEmailModal from "./ComposeEmailModal";

type MailNavFolder = OfficeEmailFolder | "starred";

interface EmailWorkspaceProps {
  onNotify: (type: "ok" | "err", text: string) => void;
  onUnreadChange?: (count: number) => void;
}

export default function EmailWorkspace({
  onNotify,
  onUnreadChange,
}: EmailWorkspaceProps) {
  const [folder, setFolder] = useState<MailNavFolder>("inbox");
  const [search, setSearch] = useState("");
  const [messages, setMessages] = useState<OfficeEmailMessage[]>([]);
  const [counts, setCounts] = useState({
    inbox: 0,
    sent: 0,
    starred: 0,
    archived: 0,
    trash: 0,
  });
  const [transport, setTransport] = useState<EmailTransportStatus | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);

  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const loadMailbox = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ folder });
      if (search.trim()) qs.set("q", search.trim());
      const res = await fetch(`/api/emails?${qs.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = (await res.json()) as {
        ok: boolean;
        messages: OfficeEmailMessage[];
        unreadInboxCount: number;
        counts: typeof counts;
        transport: EmailTransportStatus;
      };
      if (json.ok) {
        setMessages(json.messages);
        setCounts(json.counts);
        setTransport(json.transport);
        onUnreadChange?.(json.unreadInboxCount);
      }
    } finally {
      setLoading(false);
    }
  }, [folder, search, onUnreadChange]);

  useEffect(() => {
    void loadMailbox();
  }, [loadMailbox]);

  useEffect(() => {
    const channel = supabaseBrowser
      .channel("helvetecha-office-emails-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: DB_TABLES.OFFICE_EMAILS },
        () => {
          void loadMailbox();
        }
      )
      .subscribe();

    return () => {
      void supabaseBrowser.removeChannel(channel);
    };
  }, [loadMailbox]);

  const activeMessage =
    messages.find((m) => m.id === selectedId) || messages[0] || null;

  const patchMessage = async (
    id: string,
    patch: Partial<{
      folder: OfficeEmailFolder;
      isRead: boolean;
      isStarred: boolean;
    }>
  ) => {
    await fetch(`/api/emails/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await loadMailbox();
  };

  const handleSelectMessage = async (msg: OfficeEmailMessage) => {
    setSelectedId(msg.id);
    setReplyOpen(false);
    setReplyBody("");
    if (!msg.isRead) {
      await patchMessage(msg.id, { isRead: true });
    }
  };

  const handleDeleteMessage = async (msg: OfficeEmailMessage) => {
    if (msg.folder !== "trash") {
      await patchMessage(msg.id, { folder: "trash" });
      onNotify("ok", "Pesan dipindahkan ke Sampah.");
      return;
    }
    await fetch(`/api/emails/${encodeURIComponent(msg.id)}`, {
      method: "DELETE",
    });
    setSelectedId(null);
    onNotify("ok", "Pesan dihapus permanen.");
    await loadMailbox();
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMessage || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      const replyToAddress =
        activeMessage.folder === "sent"
          ? activeMessage.toEmail
          : activeMessage.fromEmail;
      const subject = activeMessage.subject.toLowerCase().startsWith("re:")
        ? activeMessage.subject
        : `Re: ${activeMessage.subject}`;

      const res = await fetch("/api/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: replyToAddress,
          subject,
          bodyText: replyBody.trim(),
          inReplyTo: activeMessage.messageId || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        provider?: string;
        error?: string;
      };
      if (res.ok && json.ok) {
        setReplyBody("");
        setReplyOpen(false);
        onNotify(
          "ok",
          json.provider === "dev_outbox"
            ? "Balasan dicatat di Terkirim (tambahkan RESEND_API_KEY / SMTP di .env.local untuk kirim ke inbox eksternal)."
            : `Balasan terkirim ke ${replyToAddress}.`
        );
        await loadMailbox();
      } else {
        onNotify("err", json.error || "Gagal mengirim balasan.");
      }
    } finally {
      setSendingReply(false);
    }
  };

  const folderItems: {
    id: MailNavFolder;
    label: string;
    icon: typeof Inbox;
    count: number;
  }[] = [
    { id: "inbox", label: "Kotak Masuk", icon: Inbox, count: counts.inbox },
    { id: "sent", label: "Terkirim", icon: Send, count: counts.sent },
    { id: "starred", label: "Berbintang", icon: Star, count: counts.starred },
    { id: "archived", label: "Arsip", icon: Archive, count: counts.archived },
    { id: "trash", label: "Sampah", icon: Trash2, count: counts.trash },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[calc(100dvh-9.5rem)] lg:min-h-[580px]">
        {/* LEFT RAIL: COMPOSE + FOLDERS + CONNECTION STATUS */}
        <aside className="lg:col-span-3 flex flex-col justify-between gap-4">
          <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-4 space-y-4 shadow-[0_8px_24px_-16px_rgba(24,24,27,0.06)]">
            <button
              type="button"
              onClick={() => setShowCompose(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <PenSquare className="w-4 h-4" />
              <span>Tulis Email</span>
            </button>

            <nav className="space-y-1">
              {folderItems.map((item) => {
                const Icon = item.icon;
                const active = folder === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setFolder(item.id);
                      setSelectedId(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-zinc-900 text-white"
                        : "text-zinc-600 hover:bg-[#F4F4F2] hover:text-zinc-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          active ? "text-emerald-400" : "text-zinc-400"
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                        active
                          ? "bg-zinc-800 text-emerald-400"
                          : "bg-[#F4F4F2] text-zinc-500"
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Domain Mail Transport Status Card */}
          <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                Mail Domain
              </span>
              <span className="font-mono text-[10px] font-bold text-emerald-700">
                {transport?.domain || "helvetecha.tech"}
              </span>
            </div>

            <div className="rounded-xl bg-[#F7F7F5] border border-zinc-200/80 p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Kirim (Outbound)</span>
                <span
                  className={`font-mono text-[10px] font-bold uppercase ${
                    transport?.outboundConfigured
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }`}
                >
                  {transport?.outboundConfigured
                    ? transport.outboundProvider === "cloudflare"
                      ? "Cloudflare Mail"
                      : transport.outboundProvider
                    : "Belum diset"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Masuk (Cloudflare)</span>
                <span
                  className={`font-mono text-[10px] font-bold uppercase ${
                    transport?.inboundWebhookConfigured
                      ? "text-emerald-700"
                      : "text-zinc-500"
                  }`}
                >
                  {transport?.inboundWebhookConfigured ? "Worker Aktif" : "Siap Hook"}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Gateway:{" "}
              <code className="font-mono text-[10px] text-zinc-700">
                mail-gateway.helvetecha.tech
              </code>
            </p>
          </div>
        </aside>

        {/* MIDDLE LIST: SEARCH + MESSAGES */}
        <section className="lg:col-span-4 rounded-[1.5rem] bg-white border border-zinc-200/90 overflow-hidden flex flex-col shadow-[0_8px_24px_-16px_rgba(24,24,27,0.06)]">
          <div className="p-3.5 border-b border-zinc-100 flex items-center gap-2 shrink-0">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pengirim atau subjek..."
                className="w-full pl-8 pr-3 py-2 rounded-full bg-[#F7F7F5] border border-zinc-200/80 text-xs text-zinc-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadMailbox()}
              aria-label="Muat ulang kotak email"
              className="p-2 rounded-full bg-[#F7F7F5] hover:bg-zinc-200/80 text-zinc-600 cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto editorial-scroll divide-y divide-zinc-100">
            {loading ? (
              <div className="py-16 flex items-center justify-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memuat pesan...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-16 px-6 text-center space-y-2">
                <Mail className="w-8 h-8 text-zinc-300 mx-auto" />
                <p className="text-xs font-semibold text-zinc-500">
                  Belum ada pesan di folder ini.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isSelected = activeMessage?.id === msg.id;
                const displayCounterpart =
                  msg.folder === "sent"
                    ? `Kepada: ${msg.toEmail}`
                    : msg.fromName || msg.fromEmail;

                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => void handleSelectMessage(msg)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? "bg-emerald-50/70 border-l-2 border-emerald-600"
                        : "hover:bg-[#FAFAF8]"
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        msg.isRead ? "bg-transparent" : "bg-emerald-600"
                      }`}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-xs truncate ${
                            msg.isRead
                              ? "font-semibold text-zinc-700"
                              : "font-bold text-zinc-950"
                          }`}
                        >
                          {displayCounterpart}
                        </p>
                        <span className="font-mono text-[10px] text-zinc-400 shrink-0">
                          {new Date(msg.createdAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </div>
                      <p
                        className={`text-xs truncate ${
                          msg.isRead
                            ? "text-zinc-600"
                            : "font-semibold text-zinc-900"
                        }`}
                      >
                        {msg.subject}
                      </p>
                      <p className="text-[11px] text-zinc-400 line-clamp-1">
                        {msg.bodyText}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT PANE: FULL MESSAGE VIEW & INLINE REPLY */}
        <section className="lg:col-span-5 rounded-[1.5rem] bg-white border border-zinc-200/90 overflow-hidden flex flex-col shadow-[0_8px_24px_-16px_rgba(24,24,27,0.06)]">
          {!activeMessage ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
              <MailOpen className="w-10 h-10 text-zinc-200" />
              <p className="text-sm font-semibold text-zinc-500">
                Pilih pesan untuk membaca detailnya
              </p>
            </div>
          ) : (
            <>
              <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReplyOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Balas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void patchMessage(activeMessage.id, {
                        isStarred: !activeMessage.isStarred,
                      })
                    }
                    aria-label="Bintangi pesan"
                    className={`p-2 rounded-full border transition-colors cursor-pointer ${
                      activeMessage.isStarred
                        ? "bg-amber-50 border-amber-200 text-amber-600"
                        : "bg-white border-zinc-200 text-zinc-500 hover:text-zinc-900"
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        activeMessage.isStarred ? "fill-current" : ""
                      }`}
                    />
                  </button>
                  {activeMessage.folder !== "archived" && (
                    <button
                      type="button"
                      onClick={() =>
                        void patchMessage(activeMessage.id, {
                          folder: "archived",
                        })
                      }
                      aria-label="Arsipkan pesan"
                      className="p-2 rounded-full bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handleDeleteMessage(activeMessage)}
                  aria-label="Hapus pesan"
                  className="p-2 rounded-full bg-white border border-zinc-200 text-zinc-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto editorial-scroll p-6 space-y-5">
                <div className="space-y-2 pb-4 border-b border-zinc-100">
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-zinc-900 leading-snug">
                    {activeMessage.subject}
                  </h3>
                  <div className="text-xs text-zinc-500 space-y-0.5">
                    <p>
                      <strong className="text-zinc-800">Dari:</strong>{" "}
                      {activeMessage.fromName
                        ? `${activeMessage.fromName} <${activeMessage.fromEmail}>`
                        : activeMessage.fromEmail}
                    </p>
                    <p>
                      <strong className="text-zinc-800">Kepada:</strong>{" "}
                      {activeMessage.toEmail}
                    </p>
                    <p className="font-mono text-[10px] text-zinc-400 pt-0.5">
                      {new Date(activeMessage.createdAt).toLocaleString(
                        "id-ID",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}{" "}
                      · {activeMessage.source}
                    </p>
                  </div>
                </div>

                <div className="text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">
                  {activeMessage.bodyText}
                </div>

                {replyOpen && (
                  <form
                    onSubmit={handleSendReply}
                    className="pt-4 border-t border-zinc-100 space-y-3"
                  >
                    <p className="text-xs font-bold text-zinc-900">
                      Balas ke{" "}
                      {activeMessage.folder === "sent"
                        ? activeMessage.toEmail
                        : activeMessage.fromEmail}
                    </p>
                    <textarea
                      rows={5}
                      required
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Tulis balasan email..."
                      className={textareaClass}
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyOpen(false)}
                        className="px-4 py-2 rounded-full bg-[#F4F4F2] text-xs font-semibold text-zinc-600 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={sendingReply}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                      >
                        {sendingReply ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>Kirim Balasan</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {showCompose && (
        <ComposeEmailModal
          fromAddress={
            transport?.fromAddress ||
            "Helvetecha Office <noreply@helvetecha.tech>"
          }
          onClose={() => setShowCompose(false)}
          onSent={async (provider) => {
            onNotify(
              "ok",
              provider === "dev_outbox"
                ? "Email dicatat di Terkirim (set RESEND_API_KEY / SMTP di .env.local untuk pengiriman nyata)."
                : "Email berhasil dikirim!"
            );
            setFolder("sent");
            await loadMailbox();
          }}
        />
      )}
    </div>
  );
}
