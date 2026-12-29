"use client";

import { FileCheck2, Mail, MessageCircle } from "lucide-react";
import type { SiteCMSData } from "@/domain/types";
import {
  buildGmailUrl,
  buildWaUrl,
  formatDisplayPhone,
} from "@/services/contact.service";
import { useSiteCMS } from "@/state/cms-context";

export default function SlaPolicyView({
  initialCms,
}: {
  initialCms?: SiteCMSData;
}) {
  const { cms: contextCms } = useSiteCMS();
  const cms = initialCms ?? contextCms;
  const waComplaintUrl = buildWaUrl(
    cms.brand.waNumber,
    cms.brand.waComplaintTemplate
  );
  const emailComplaintUrl = buildGmailUrl(
    cms.brand.emailAddress,
    cms.brand.emailComplaintSubject,
    cms.brand.emailComplaintBody
  );
  const displayPhone = formatDisplayPhone(cms.brand.waNumber);

  return (
    <section className="tactile-surface rounded-[1.75rem] p-6 sm:p-10 md:p-12 border border-zinc-200/90 w-full">
      <div className="max-w-4xl mx-auto flex flex-col items-stretch">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-8 pb-8 border-b border-zinc-200/80">
          <div className="p-3.5 bg-emerald-50 border border-emerald-200/70 rounded-2xl shrink-0 w-fit">
            <FileCheck2 className="w-7 h-7 text-emerald-700" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-700 font-semibold">
              Dokumen Legal · {cms.brand.legalName}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight mt-1">
              Kebijakan Lisensi &amp; Tingkat Layanan (SLA)
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Berlaku Efektif: {cms.legalDocs.effectiveDate} · Standar keandalan
              operasional &amp; dukungan teknis Helvetecha
            </p>
          </div>
        </div>

        <div className="space-y-8 text-sm sm:text-[15px] text-zinc-600 leading-relaxed">
          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              1. Komitmen Ketersediaan Sistem (Uptime)
            </h2>
            <p>
              Untuk layanan terkelola di bawah lisensi <strong>Ordo</strong>{" "}
              (SaaS) dan <strong>Prime</strong> (Customize SaaS) yang di-hosting
              pada infrastruktur kelolaan {cms.brand.legalName}, kami
              menargetkan tingkat ketersediaan sistem sebesar{" "}
              <strong className="text-emerald-700">
                {cms.legalDocs.slaUptime}
              </strong>{" "}
              di luar jadwal pemeliharaan terencana (
              <em>scheduled maintenance</em>) yang diinformasikan sebelumnya
              kepada mitra.
            </p>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              2. Klasifikasi Insiden &amp; Waktu Respon
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
              <div className="rounded-2xl bg-[#F4F4F2] border border-zinc-200/80 p-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-700">
                  Prioritas 1 · Kritis
                </span>
                <p className="text-base font-bold text-zinc-900 mt-1">
                  {cms.legalDocs.slaP1Response}
                </p>
                <p className="text-xs text-zinc-600 mt-1">
                  Sistem utama tidak dapat diakses atau transaksi operasional
                  berhenti total.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F4F2] border border-zinc-200/80 p-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Prioritas 2 · Mayor
                </span>
                <p className="text-base font-bold text-zinc-900 mt-1">
                  {cms.legalDocs.slaP2Response}
                </p>
                <p className="text-xs text-zinc-600 mt-1">
                  Modul tertentu mengalami gangguan namun operasional inti masih
                  berjalan.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F4F2] border border-zinc-200/80 p-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Prioritas 3 · Minor
                </span>
                <p className="text-base font-bold text-zinc-900 mt-1">
                  {cms.legalDocs.slaP3Response}
                </p>
                <p className="text-xs text-zinc-600 mt-1">
                  Penyesuaian tampilan, pertanyaan penggunaan, atau permintaan
                  peningkatan ringan.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              3. Pencadangan Data &amp; Pemulihan (Backup)
            </h2>
            <p>
              Basis data pada layanan terkelola <em>Ordo</em> dan <em>Prime</em>{" "}
              dicadangkan secara otomatis setiap hari secara terenkripsi. Untuk
              lisensi <em>Apex</em> (Jual Lepas) yang dioperasikan mandiri pada
              server klien, pengelolaan infrastruktur, keamanan jaringan, serta
              pencadangan data menjadi tanggung jawab penuh tim teknis klien
              pasca masa garansi serah terima berakhir.
            </p>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              4. Masa Garansi &amp; Batas Cakupan
            </h2>
            <p>
              Garansi perbaikan bug mencakup ketidaksesuaian fungsi terhadap
              spesifikasi yang telah disepakati dalam dokumen briefing.
              Permintaan fitur baru di luar ruang lingkup awal, modifikasi oleh
              pihak ketiga tanpa persetujuan tertulis, atau gangguan akibat
              penyedia layanan eksternal tidak termasuk dalam cakupan garansi
              standar dan akan ditangani melalui kesepakatan pengembangan
              lanjutan.
            </p>
          </section>

          <section className="mt-8 p-6 bg-emerald-50/70 border border-emerald-200/70 rounded-2xl space-y-4">
            <p className="text-sm text-zinc-700 m-0">
              Membutuhkan lampiran SLA khusus untuk pengadaan korporasi atau
              ingin melaporkan insiden teknis? Hubungi tim resmi kami:
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={emailComplaintUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{cms.brand.emailAddress}</span>
              </a>
              <a
                href={waComplaintUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Dukungan ({displayPhone})</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
