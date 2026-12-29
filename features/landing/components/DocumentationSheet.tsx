"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  ListFilter,
  Search,
  X,
} from "lucide-react";
import type { DocumentCategory } from "@/domain/types";
import { useSiteCMS } from "@/state/cms-context";

type DocFilter = "semua" | DocumentCategory | "genesis";

const FILTER_OPTIONS: { id: DocFilter; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "publikasi", label: "Publikasi" },
  { id: "product-line", label: "Product Line" },
  { id: "pembayaran", label: "Pembayaran" },
  { id: "genesis", label: "Rekam Jejak Karya" },
];

export default function DocumentationSheet() {
  const { cms } = useSiteCMS();
  const [filter, setFilter] = useState<DocFilter>("semua");
  const [mobileSearch, setMobileSearch] = useState("");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(e.target as Node)
      ) {
        setFilterMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [filterMenuOpen]);

  const query = mobileSearch.trim().toLowerCase();

  const baseFilteredDocs =
    filter === "semua"
      ? cms.documents
      : filter === "genesis"
        ? []
        : cms.documents.filter((doc) => doc.category === filter);

  const filteredDocs = query
    ? baseFilteredDocs.filter(
        (doc) =>
          doc.title.toLowerCase().includes(query) ||
          doc.categoryLabel.toLowerCase().includes(query) ||
          doc.summary.toLowerCase().includes(query)
      )
    : baseFilteredDocs;

  const filteredGenesis = query
    ? cms.genesisArchive.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.productLine.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.badge.toLowerCase().includes(query)
      )
    : cms.genesisArchive;

  const showDocs = filter !== "genesis";
  const showGenesis = filter === "semua" || filter === "genesis";

  return (
    <div className="space-y-5 md:space-y-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 pb-4 md:pb-6 border-b border-zinc-200/80">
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

        {/* MOBILE ONLY: Hamburger Filter Icon (Left) + Search Bar (Right) */}
        <div className="md:hidden flex items-center gap-2.5 w-full">
          <div ref={filterMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setFilterMenuOpen((v) => !v)}
              aria-expanded={filterMenuOpen}
              aria-label="Filter kategori dokumentasi"
              className={`relative w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                filter !== "semua" || filterMenuOpen
                  ? "bg-zinc-900 border-zinc-900 text-white"
                  : "bg-white border-zinc-200/90 text-zinc-700"
              }`}
            >
              <ListFilter className="w-4 h-4" />
              {filter !== "semua" && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#F7F7F5]" />
              )}
            </button>

            {filterMenuOpen && (
              <div className="absolute left-0 top-[calc(100%+0.5rem)] z-40 w-52 rounded-2xl bg-white border border-zinc-200 shadow-xl p-1.5 space-y-0.5">
                {FILTER_OPTIONS.map((item) => {
                  const active = filter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setFilter(item.id);
                        setFilterMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-zinc-900 text-white"
                          : "text-zinc-700 hover:bg-[#F4F4F2]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={mobileSearch}
              onChange={(e) => setMobileSearch(e.target.value)}
              placeholder="Cari dokumen atau karya..."
              className="w-full h-11 pl-10 pr-9 rounded-full bg-white border border-zinc-200/90 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-600 transition-colors"
            />
            {mobileSearch && (
              <button
                type="button"
                onClick={() => setMobileSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* DESKTOP ONLY: Original Filter Pill Badges (100% Untouched) */}
        <div className="hidden md:inline-flex flex-wrap gap-1 p-1 rounded-full bg-white border border-zinc-200/90 shadow-xs w-fit">
          {FILTER_OPTIONS.map((item) => (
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

      {showDocs && (
        <section className="space-y-3.5 md:space-y-4">
          <div className="flex items-start md:items-center justify-between gap-4 px-1">
            <h3 className="font-mono text-[11px] md:text-xs font-semibold uppercase tracking-[0.14em] md:tracking-[0.18em] text-zinc-500 leading-snug max-w-[68%] md:max-w-none">
              Publikasi, Panduan Produk &amp; Pembayaran
            </h3>
            <span className="font-mono text-[10px] md:text-[11px] text-zinc-400 whitespace-nowrap shrink-0 pt-0.5 md:pt-0">
              {filteredDocs.length} DOKUMEN
            </span>
          </div>

          <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 divide-y divide-zinc-200/75 overflow-hidden">
            {filteredDocs.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-zinc-500">
                Tidak ada dokumen yang cocok dengan pencarian Anda.
              </div>
            ) : (
              filteredDocs.map((doc, idx) => {
                const isExpanded = expandedId === doc.id;
                const downloadHref = doc.fileUrl
                  ? doc.fileUrl
                  : `/api/documents/download?type=doc&id=${encodeURIComponent(doc.id)}`;

                return (
                  <article
                    key={doc.id}
                    className="px-5 sm:px-7 py-4 sm:py-6 hover:bg-[#F9F9F7] transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-8">
                      <div className="flex items-start gap-3.5 sm:gap-6 min-w-0 flex-1">
                        <span className="font-mono text-xs font-semibold text-zinc-400 pt-1 shrink-0 w-6">
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <div className="space-y-1 sm:space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                              {doc.categoryLabel}
                            </span>
                            <span className="text-zinc-300">·</span>
                            <span className="font-mono text-[10px] text-zinc-400">
                              {doc.format} · {doc.edition}
                            </span>
                          </div>

                          <h4 className="text-sm sm:text-lg font-bold tracking-[-0.02em] text-zinc-900 leading-snug">
                            {doc.title}
                          </h4>

                          {/* Hidden on mobile per Poin 5c; untouched on desktop */}
                          <p className="hidden md:block text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-3xl">
                            {doc.summary}
                          </p>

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

                      <div className="flex items-center gap-2.5 pl-9 md:pl-0 shrink-0">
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
              })
            )}
          </div>
        </section>
      )}

      {showGenesis && (
        <section className="space-y-3.5 md:space-y-4">
          <div className="flex items-start sm:items-end justify-between gap-4 px-1">
            <div className="space-y-1 max-w-[70%] sm:max-w-2xl">
              <h3 className="font-mono text-[11px] md:text-xs font-semibold uppercase tracking-[0.14em] md:tracking-[0.18em] text-emerald-700 leading-snug">
                Rekam Jejak Karya &amp; Mitra Pilot (Genesis)
              </h3>
              {/* Hidden on mobile per Poin 5b; untouched on desktop */}
              <p className="hidden md:block text-xs sm:text-sm text-zinc-600 leading-relaxed">
                Deklarasi terbuka portofolio dan mitra pilot produk baru
                Helvetecha beserta dokumen studi kasus yang dapat diunduh
                langsung.
              </p>
            </div>
            <span className="font-mono text-[10px] md:text-[11px] text-zinc-400 whitespace-nowrap shrink-0 pt-0.5 sm:pt-0">
              {filteredGenesis.length} KARYA
            </span>
          </div>

          <div className="rounded-[1.5rem] bg-white border border-zinc-200/90 divide-y divide-zinc-200/75 overflow-hidden">
            {filteredGenesis.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-zinc-500">
                Tidak ada karya yang cocok dengan pencarian Anda.
              </div>
            ) : (
              filteredGenesis.map((project, idx) => {
                const downloadHref = project.fileUrl
                  ? project.fileUrl
                  : `/api/documents/download?type=genesis&id=${encodeURIComponent(project.index)}`;

                return (
                  <article
                    key={project.index}
                    className="px-5 sm:px-7 py-4 sm:py-6 hover:bg-[#F9F9F7] transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-8">
                      <div className="flex items-start gap-3.5 sm:gap-6 min-w-0 flex-1">
                        <span className="font-mono text-xs font-semibold text-zinc-400 pt-1 shrink-0 w-6">
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <div className="space-y-1 sm:space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                              {project.badge}
                            </span>
                            <span className="text-zinc-300">·</span>
                            <span className="font-mono text-[10px] text-zinc-400">
                              {project.productLine} · {project.category}
                            </span>
                          </div>

                          <h4 className="text-sm sm:text-lg font-bold tracking-[-0.02em] text-zinc-900 leading-snug">
                            {project.title}
                          </h4>

                          {/* Hidden on mobile per Poin 5c; untouched on desktop */}
                          <p className="hidden md:block text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-3xl">
                            {project.desc}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pl-9 md:pl-0 shrink-0">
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
              })
            )}
          </div>
        </section>
      )}
    </div>
  );
}
