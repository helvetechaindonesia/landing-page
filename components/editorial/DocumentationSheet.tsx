"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Download } from "lucide-react";
import { type DocumentCategory } from "@/lib/helvetecha-data";
import { useSiteCMS } from "@/components/cms/CMSProvider";

type DocFilter = "semua" | DocumentCategory | "genesis";

export default function DocumentationSheet() {
  const { cms } = useSiteCMS();
  const [filter, setFilter] = useState<DocFilter>("semua");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredDocs =
    filter === "semua"
      ? cms.documents
      : filter === "genesis"
        ? []
        : cms.documents.filter((doc) => doc.category === filter);

  const showDocs = filter !== "genesis";
  const showGenesis = filter === "semua" || filter === "genesis";

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Header + Clean Category Filter Pills */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-zinc-200/80">
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-zinc-900">
            Perpustakaan{" "}
            <span className="text-emerald-700">Dokumentasi</span> &amp; Arsip
          </h2>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Publikasi resmi, panduan lini produk, skema pembayaran, serta rekam
            jejak karya <strong className="text-zinc-900">Genesis</strong> yang
            dapat langsung Anda baca dan unduh secara terbuka.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 rounded-full bg-white border border-zinc-200/90 shadow-xs w-fit">
          {(
            [
              { id: "semua", label: "Semua" },
              { id: "publikasi", label: "Publikasi" },
              { id: "product-line", label: "Product Line" },
              { id: "pembayaran", label: "Pembayaran" },
              { id: "genesis", label: "Rekam Jejak Karya" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                filter === item.id
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1 — SWISS EDITORIAL INDEX LIST (PUBLIKASI, PRODUCT LINE & PEMBAYARAN) */}
      {showDocs && (
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Publikasi, Panduan Produk &amp; Pembayaran
            </h3>
            <span className="font-mono text-[11px] text-zinc-400">
              {filteredDocs.length} DOKUMEN
            </span>
          </div>

          <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 divide-y divide-zinc-200/75 overflow-hidden">
            {filteredDocs.map((doc, idx) => {
              const isExpanded = expandedId === doc.id;
              const downloadHref = doc.fileUrl
                ? doc.fileUrl
                : `/api/documents/download?type=doc&id=${encodeURIComponent(doc.id)}`;

              return (
                <article
                  key={doc.id}
                  className="px-5 sm:px-7 py-5 sm:py-6 hover:bg-[#F9F9F7] transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8">
                    {/* Left: Clean Index + Title + Concise Summary + Inline Meta */}
                    <div className="flex items-start gap-4 sm:gap-6 min-w-0 flex-1">
                      <span className="font-mono text-xs font-semibold text-zinc-400 pt-1 shrink-0 w-6">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                            {doc.categoryLabel}
                          </span>
                          <span className="text-zinc-300">·</span>
                          <span className="font-mono text-[10px] text-zinc-400">
                            {doc.format} · {doc.edition}
                          </span>
                        </div>

                        <h4 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-zinc-900 leading-snug">
                          {doc.title}
                        </h4>

                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-3xl">
                          {doc.summary}
                        </p>

                        {/* Expandable Key Points Inline */}
                        {isExpanded && doc.keyPoints.length > 0 && (
                          <ul className="pt-3 mt-3 border-t border-zinc-100 space-y-1.5 max-w-2xl">
                            {doc.keyPoints.map((pt) => (
                              <li
                                key={pt}
                                className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-700 leading-relaxed"
                              >
                                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Right: Clean Detail Toggle + Direct Download Action */}
                    <div className="flex items-center gap-3 pl-10 md:pl-0 shrink-0">
                      {doc.keyPoints.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : doc.id)
                          }
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                        >
                          <span>{isExpanded ? "Tutup" : "Detail"}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      <a
                        href={downloadHref}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2 — REKAM JEJAK KARYA & MITRA PILOT (GENESIS) — EXACT SAME INDEX LIST FORM */}
      {showGenesis && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
            <div className="space-y-1 max-w-2xl">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Rekam Jejak Karya &amp; Mitra Pilot (Genesis)
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                Deklarasi terbuka portofolio dan mitra pilot produk baru
                Helvetecha beserta dokumen studi kasus yang dapat diunduh
                langsung.
              </p>
            </div>
            <span className="font-mono text-[11px] text-zinc-400 shrink-0">
              {cms.genesisArchive.length} KARYA
            </span>
          </div>

          <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 divide-y divide-zinc-200/75 overflow-hidden">
            {cms.genesisArchive.map((project, idx) => {
              const downloadHref = project.fileUrl
                ? project.fileUrl
                : `/api/documents/download?type=genesis&id=${encodeURIComponent(project.index)}`;

              return (
                <article
                  key={project.index}
                  className="px-5 sm:px-7 py-5 sm:py-6 hover:bg-[#F9F9F7] transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8">
                    {/* Identical Left Index + Title + Summary + Inline Meta */}
                    <div className="flex items-start gap-4 sm:gap-6 min-w-0 flex-1">
                      <span className="font-mono text-xs font-semibold text-zinc-400 pt-1 shrink-0 w-6">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                            {project.badge}
                          </span>
                          <span className="text-zinc-300">·</span>
                          <span className="font-mono text-[10px] text-zinc-400">
                            {project.productLine} · {project.category}
                          </span>
                        </div>

                        <h4 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-zinc-900 leading-snug">
                          {project.title}
                        </h4>

                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-3xl">
                          {project.desc}
                        </p>
                      </div>
                    </div>

                    {/* Identical Right Direct Download Action */}
                    <div className="flex items-center gap-3 pl-10 md:pl-0 shrink-0">
                      <a
                        href={downloadHref}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
