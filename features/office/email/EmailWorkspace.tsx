"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  ArrowLeft,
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

function getProviderBadgeLabel(transport: EmailTransportStatus | null): string {
  if (!transport?.outboundConfigured) return "Belum diset";
  switch (transport.outboundProvider) {
    case "resend":
      return "Resend API";
    case "cloudflare":
      return "Cloudflare Mail";
    case "smtp":
      return "SMTP";
    default:
      return "Dev Outbox";
  }
}

export default function EmailWorkspace({
  onNotify,
  onUnreadChange,
}: EmailWorkspaceProps) {
  const [folder, setFolder] = useState<MailNavFolder>("inbox");
  const [search, setSearch] = useState("");
  const [messages, setMessages] = useState<OfficeEmailMessage[]>([]);
  const [unreadInboxCount, setUnreadInboxCount] = useState(0);
  const [counts, setCounts] = useState({
    inbox: 0,
    sent: 0,
    starred: 0,
    archived: 0,
    trash: 0,
  });
  const [transport, setTransport] = useState<EmailTransportStatus | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "reader">("list");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCompose, setShowCompose] = useState(false);

  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const loadMailbox = useCallback(
    async (manualRefresh = false) => {
      if (manualRefresh) setRefreshing(true);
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
          setUnreadInboxCount(json.unreadInboxCount);
          setTransport(json.transport);
          onUnreadChange?.(json.unreadInboxCount);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [folder, search, onUnreadChange]
  );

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
    setMobileView("reader");
    setReplyOpen(false);
    setReplyBody("");
    if (!msg.isRead) {
      await patchMessage(msg.id, { isRead: true });
    }
  };

  const handleDeleteMessage = async (msg: OfficeEmailMessage) => {
    if (msg.folder !== "trash") {
      await patchMessage(msg.id, { folder: "trash" });
      setMobileView("list");
      onNotify("ok", "Pesan dipindahkan ke Sampah.");
      return;
    }
    await fetch(`/api/emails/${encodeURIComponent(msg.id)}`, {
      method: "DELETE",
    });
    setSelectedId(null);
    setMobileView("list");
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
            ? "Balasan dicatat di Terkirim (mode dev_outbox)."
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

  const folderTabs: {
    id: MailNavFolder;
    label: string;
    icon: typeof Inbox;
    count: number;
    unread?: number;
  }[] = [
    {
      id: "inbox",
      label: "Kotak Masuk",
      icon: Inbox,
      count: counts.inbox,
      unread: unreadInboxCount,
    },
    { id: "sent", label: "Terkirim", icon: Send, count: counts.sent },
    { id: "starred", label: "Berbintang", icon: Star, count: counts.starred },
    { id: "archived", label: "Arsip", icon: Archive, count: counts.archived },
    { id: "trash", label: "Sampah", icon: Trash2, count: counts.trash },
  ];

  const activeTabLabel =
    folderTabs.find((t) => t.id === folder)?.label || "Kotak Masuk";

  return (
    <div className="space-y-4">
      {/* TOP SUBMENU TAB BAR + COMPACT ACTIONS */}
      <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 px-4 py-3 shadow-[0_8px_24px_-16px_rgba(24,24,27,0.06)] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Horizontal Submenu Tabs */}
        <nav
          aria-label="Submenu Folder Email"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 xl:pb-0"
        >
          {folderTabs.map((item) => {
            const Icon = item.icon;
            const active = folder === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFolder(item.id);
                  setSelectedId(null);
                  setMobileView("list");
                  setReplyOpen(false);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                  active
                    ? "bg-zinc-900 text-white"
                    : "bg-[#F4F4F2] text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active ? "text-emerald-400" : "text-zinc-500"
                  }`}
                />
                <span>{item.label}</span>
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    active
                      ? "bg-zinc-800 text-emerald-400"
                      : item.unread && item.unread > 0
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-zinc-500 border border-zinc-200/80"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Domain Transport Pill + Refresh + Compose */}
        <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2.5 shrink-0">
          <div
            title={`Kirim: ${getProviderBadgeLabel(transport)} · Masuk: ${
              transport?.inboundWebhookConfigured
                ? "Cloudflare Worker Aktif"
                : "Webhook Siap"
            }`}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F7F5] border border-zinc-200/80 text-[11px]"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                transport?.outboundConfigured
                  ? "bg-emerald-500"
                  : "bg-amber-500"
              }`}
            />
            <span className="font-mono font-bold text-zinc-700">
              {transport?.domain || "helvetecha.tech"}
            </span>
            <span className="text-zinc-300">·</span>
            <span className="font-mono text-[10px] font-semibold uppercase text-emerald-700">
              {getProviderBadgeLabel(transport)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadMailbox(true)}
              aria-label="Muat ulang kotak email"
              className="p-2.5 rounded-full bg-[#F4F4F2] hover:bg-zinc-200/80 text-zinc-600 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setShowCompose(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Tulis Email</span>
            </button>
          </div>
        </div>
      </div>

      {/* MAIN 2-COLUMN WORKSPACE: MESSAGE LIST (LEFT) + READER & REPLY (RIGHT) */}
      {/* Mobile PWA Master-Detail: Shows list OR full-screen reader with Back button */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[calc(100dvh-13.5rem)] lg:min-h-[540px]">
        {/* LEFT COLUMN: SEARCH + MESSAGE LIST */}
        <section
          className={`${
            mobileView === "reader" ? "hidden lg:flex" : "flex"
          } lg:col-span-5 rounded-[1.5rem] bg-white border border-zinc-200/90 overflow-hidden flex-col shadow-[0_8px_24px_-16px_rgba(24,24,27,0.06)] min-h-[420px] lg:min-h-0`}
        >
          <div className="p-3.5 border-b border-zinc-100 flex items-center gap-2.5 shrink-0">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Cari di ${activeTabLabel.toLowerCase()}...`}
                className="w-full pl-9 pr-3.5 py-2 rounded-full bg-[#F7F7F5] border border-zinc-200/80 text-xs text-zinc-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <span className="font-mono text-[10px] font-semibold text-zinc-400 shrink-0 pr-1">
              {messages.length} pesan
            </span>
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
                  Belum ada pesan di {activeTabLabel}.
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
                        <div className="flex items-center gap-1.5 shrink-0">
                          {msg.isStarred && (
                            <Star className="w-3 h-3 text-amber-500 fill-current" />
                          )}
                          <span className="font-mono text-[10px] text-zinc-400">
                            {new Date(msg.createdAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "2-digit",
                                month: "short",
                              }
                            )}
                          </span>
                        </div>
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

        {/* RIGHT COLUMN: FULL MESSAGE VIEW & INLINE REPLY */}
        <section
          className={`${
            mobileView === "list" ? "hidden lg:flex" : "flex"
          } lg:col-span-7 rounded-[1.5rem] bg-white border border-zinc-200/90 overflow-hidden flex-col shadow-[0_8px_24px_-16px_rgba(24,24,27,0.06)] min-h-[460px] lg:min-h-0`}
        >
          {!activeMessage ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
              <MailOpen className="w-10 h-10 text-zinc-200" />
              <p className="text-sm font-semibold text-zinc-500">
                Pilih pesan di sebelah kiri untuk membaca detailnya
              </p>
            </div>
          ) : (
            <>
              <div className="px-4 sm:px-6 py-3.5 border-b border-zinc-100 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMobileView("list")}
                    aria-label="Kembali ke daftar pesan"
                    className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4F4F2] text-zinc-700 text-xs font-semibold cursor-pointer mr-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Daftar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Balas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void patchMessage(activeMessage.id, {
                        isRead: !activeMessage.isRead,
                      })
                    }
                    title={
                      activeMessage.isRead
                        ? "Tandai belum dibaca"
                        : "Tandai sudah dibaca"
                    }
                    aria-label="Ubah status baca"
                    className="p-2 rounded-full bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                  >
                    {activeMessage.isRead ? (
                      <Mail className="w-3.5 h-3.5" />
                    ) : (
                      <MailOpen className="w-3.5 h-3.5" />
                    )}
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
                ? "Email dicatat di Terkirim (mode dev_outbox)."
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
