"use client";

import { Mail, MessageCircle, Shield } from "lucide-react";
import type { SiteCMSData } from "@/domain/types";
import {
  buildGmailUrl,
  buildWaUrl,
  formatDisplayPhone,
} from "@/services/contact.service";
import { useSiteCMS } from "@/state/cms-context";

export default function PrivacyPolicyView({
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
  const productTitles = cms.products.map((p) => p.title).join(", ");

  return (
    <section className="tactile-surface rounded-[1.75rem] p-6 sm:p-10 md:p-12 border border-zinc-200/90 w-full">
      <div className="max-w-4xl mx-auto flex flex-col items-stretch">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 pb-8 border-b border-zinc-200/80">
          <div className="p-3.5 bg-emerald-50 border border-emerald-200/70 rounded-2xl w-fit">
            <Shield className="w-7 h-7 text-emerald-700" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-700 font-semibold">
              Dokumen Legal · {cms.brand.legalName}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 mt-1">
              Kebijakan Privasi (Privacy Policy)
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Berlaku Efektif &amp; Pembaruan Terakhir:{" "}
              {cms.legalDocs.effectiveDate}
            </p>
          </div>
        </div>

        <div className="space-y-8 text-zinc-600 leading-relaxed text-sm sm:text-[15px]">
          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              1. Identitas Pengendali Data Pribadi
            </h2>
            <p className="mb-3">
              Kebijakan Privasi ini menjelaskan bagaimana{" "}
              <strong className="text-zinc-900">{cms.brand.legalName}</strong>{" "}
              (&ldquo;Helvetecha&rdquo;, &ldquo;Kami&rdquo;), selaku Pengendali
              Data Pribadi yang tunduk pada ketentuan{" "}
              <strong className="text-zinc-800">
                Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data
                Pribadi (UU PDP)
              </strong>{" "}
              Republik Indonesia, mengumpulkan, memproses, menyimpan, dan
              melindungi data pribadi maupun data bisnis Anda saat mengakses
              situs web maupun ekosistem produk kami ({productTitles}).
            </p>
            {cms.legalDocs.privacySummary && (
              <p className="bg-[#F4F4F2] p-4 rounded-xl border border-zinc-200/80 text-zinc-700 text-sm">
                {cms.legalDocs.privacySummary}
              </p>
            )}
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              2. Kategori Data yang Kami Kumpulkan
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-zinc-800">
                  Data Identitas &amp; Kontak:
                </strong>{" "}
                nama lengkap, nama perusahaan/instansi, jabatan, alamat email,
                dan nomor WhatsApp yang Anda kirimkan saat sesi konsultasi,
                briefing, maupun pengajuan aduan.
              </li>
              <li>
                <strong className="text-zinc-800">
                  Data Operasional &amp; Briefing Proyek:
                </strong>{" "}
                informasi alur kerja bisnis, struktur organisasi, dan kebutuhan
                teknis yang Anda bagikan secara sukarela untuk perancangan
                sistem (lisensi <em>Prime</em> maupun <em>Apex</em>).
              </li>
              <li>
                <strong className="text-zinc-800">
                  Data Teknis &amp; Penggunaan Sistem:
                </strong>{" "}
                log akses, alamat IP, jenis perangkat, serta metrik performa
                sistem pada layanan berlangganan (<em>Ordo</em> &amp;{" "}
                <em>Prime</em>) semata-mata untuk keandalan dan keamanan
                infrastruktur.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              3. Tujuan &amp; Dasar Pemrosesan Data
            </h2>
            <p className="mb-3">
              Kami hanya memproses data Anda secara terbatas, sah, dan
              transparan untuk tujuan berikut:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Menyusun analisa kebutuhan, proposal arsitektur, dan rate card
                sesuai hasil sesi konsultasi;
              </li>
              <li>
                Menyediakan, mengoperasikan, memelihara, dan meningkatkan
                keamanan seluruh produk dan layanan Helvetecha;
              </li>
              <li>
                Menangani dukungan teknis, komunikasi administratif, dan tindak
                lanjut aduan resmi klien;
              </li>
              <li>
                Memenuhi kewajiban hukum dan peraturan perundang-undangan yang
                berlaku di wilayah Republik Indonesia.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              4. Keamanan, Retensi &amp; Larangan Penjualan Data
            </h2>
            <p className="mb-3">
              Helvetecha menerapkan langkah pengamanan teknis dan organisasional
              yang wajar—termasuk enkripsi transmisi data, kontrol akses
              berbasis peran (RBAC), dan isolasi basis data—untuk melindungi
              informasi dari akses tidak sah, kebocoran, maupun perusakan.
            </p>
            <p className="bg-[#F4F4F2] p-5 rounded-xl border border-zinc-200/80 text-zinc-700">
              <strong className="text-zinc-900">
                Komitmen Nol Komersialisasi Data:
              </strong>{" "}
              Kami tidak pernah menjual, menyewakan, atau memperdagangkan data
              pribadi maupun data operasional klien kepada pihak ketiga mana
              pun. Data hanya disimpan selama diperlukan untuk pemenuhan layanan
              atau sesuai batas retensi yang disepakati dalam kontrak kemitraan
              / NDA.
            </p>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              5. Hak Anda sebagai Subjek Data
            </h2>
            <p className="mb-3">
              Sesuai UU PDP, Anda berhak untuk: (a) memperoleh kejelasan
              identitas dan tujuan pemrosesan data; (b) meminta akses, koreksi,
              atau pembaruan data; (c) meminta penghapusan atau penghentian
              pemrosesan data setelah masa perjanjian berakhir; serta (d)
              mengajukan keberatan atau aduan resmi atas dugaan insiden data.
            </p>
          </section>

          <section className="mt-8 p-6 bg-emerald-50/70 border border-emerald-200/70 rounded-2xl space-y-4">
            <p className="text-sm text-zinc-700 m-0">
              Untuk permintaan akses data, penghapusan, atau pertanyaan terkait
              privasi, hubungi Petugas Pelindungan Data{" "}
              <strong className="text-zinc-900">{cms.brand.legalName}</strong>:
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
                <span>WhatsApp Resmi ({displayPhone})</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
