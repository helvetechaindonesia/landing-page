import React from "react";
import { Scale } from "lucide-react";
import { BRAND } from "@/lib/helvetecha-data";

export default function TermsAndConditions() {
  return (
    <section className="tactile-surface rounded-[1.75rem] p-6 sm:p-10 md:p-12 border border-zinc-200/90 relative overflow-hidden w-full">
      <div className="max-w-4xl mx-auto flex flex-col items-stretch">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-8 pb-8 border-b border-zinc-200/80 relative z-10">
          <div className="p-3.5 bg-emerald-50 border border-emerald-200/70 rounded-2xl shrink-0 w-fit">
            <Scale className="w-7 h-7 text-emerald-700" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-700 font-semibold">
              Dokumen Legal · {BRAND.legalName}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight mt-1">
              Syarat &amp; Ketentuan (Terms of Service)
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Berlaku Efektif &amp; Pembaruan Terakhir: 27 Desember 2026
            </p>
          </div>
        </div>

        <div className="space-y-8 relative z-10 text-sm sm:text-[15px] text-zinc-600 leading-relaxed">
          {/* Official Legal Entity Declaration */}
          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              1. Deklarasi Resmi Badan Hukum &amp; Penerimaan Syarat
            </h2>
            <div className="bg-[#F4F4F2] p-5 rounded-xl border border-zinc-200/80 text-zinc-700 mb-4">
              <p className="m-0">
                Situs web, merek dagang{" "}
                <strong className="text-zinc-900">Helvetecha</strong>, serta
                seluruh lini produk perangkat lunak (<em>Safron</em>,{" "}
                <em>Anise</em>, <em>Clove</em>, <em>Kardamom</em>, dan{" "}
                <em>Cinnamon</em>) dimiliki, dikelola, dan dioperasikan secara
                resmi oleh{" "}
                <strong className="text-zinc-900">{BRAND.legalName}</strong>,
                suatu perseroan terbatas yang didirikan secara sah berdasarkan
                hukum Negara Kesatuan Republik Indonesia.
              </p>
            </div>
            <p>
              Dengan mengakses situs web, mengajukan sesi konsultasi, atau
              menggunakan produk dan layanan Helvetecha, Anda menyatakan telah
              membaca, memahami, dan menyetujui untuk terikat secara hukum oleh
              Syarat &amp; Ketentuan ini beserta perjanjian turunan yang
              disepakati secara tertulis.
            </p>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              2. Ruang Lingkup Produk &amp; Skema Lisensi
            </h2>
            <p className="mb-3">
              Helvetecha menyediakan perangkat lunak dan jasa rekayasa sistem
              melalui empat skema lisensi resmi:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-zinc-900">Ordo (SaaS Murni):</strong>{" "}
                hak akses berlangganan atas perangkat lunak siap pakai seperti{" "}
                <em>Anise</em> dan <em>Clove</em>, tanpa pengalihan kepemilikan
                kode sumber.
              </li>
              <li>
                <strong className="text-zinc-900">
                  Prime (Customize SaaS):
                </strong>{" "}
                sistem adaptif yang dirancang khusus mengikuti alur bisnis klien
                (seperti <em>Safron</em>, <em>Kardamom</em>, dan{" "}
                <em>Cinnamon</em>) dengan skema kemitraan berkelanjutan.
              </li>
              <li>
                <strong className="text-zinc-900">Apex (Jual Lepas):</strong>{" "}
                skema pembelian putus (non-kemitraan) yang hanya dibuka apabila
                fungsi dan ruang lingkup proyek memungkinkan, diatur dalam
                kontrak serah terima terpisah.
              </li>
              <li>
                <strong className="text-zinc-900">
                  Genesis (Portfolio &amp; Pilot RnD):
                </strong>{" "}
                skema kolaborasi uji coba produk baru dengan deklarasi
                transparan mitra pilot sebagai bagian dari riset dan validasi
                bersama.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              3. Penetapan Biaya, Rate Card &amp; Pembayaran
            </h2>
            <p>
              Untuk lini produk berlisensi <em>Ordo</em>, biaya mengikuti paket
              langganan resmi yang berlaku. Untuk lini produk berlisensi{" "}
              <em>Prime</em> dan <em>Apex</em>, Helvetecha tidak menerbitkan
              daftar harga baku; <em>rate card</em> dan jadwal termin pembayaran
              baru ditetapkan secara resmi setelah sesi konsultasi, audit
              kebutuhan, dan briefing diselesaikan bersama klien.
            </p>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              4. Hak Kekayaan Intelektual &amp; Orisinalitas
            </h2>
            <p className="mb-3">
              Seluruh karya, desain antarmuka, dokumentasi, dan kode yang
              dihasilkan Helvetecha adalah 100% orisinil.
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Pada skema <em>Ordo</em> dan <em>Prime</em>, hak guna komersial
                diberikan penuh kepada mitra sesuai masa berlaku lisensi,
                sedangkan hak cipta kreator atas kerangka mesin inti tetap
                dimiliki oleh {BRAND.legalName}.
              </li>
              <li>
                Pada skema <em>Apex</em>, batas pengalihan hak guna penuh dan
                akses kode sumber diatur secara rinci dalam dokumen kontrak
                pembelian putus.
              </li>
              <li>
                Klien bertanggung jawab penuh atas legalitas aset, merek, atau
                konten pihak ketiga yang diserahkan kepada Helvetecha untuk
                diintegrasikan ke dalam sistem.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              5. Publikasi Kemitraan &amp; Kerahasiaan (NDA)
            </h2>
            <p>
              Sebagai bentuk transparansi dan validasi karya, Helvetecha berhak
              mencantumkan nama dan/atau logo mitra pada daftar partner resmi
              serta deklarasi pilot <em>Genesis</em>. Apabila proyek
              membutuhkan kerahasiaan penuh (<em>Non-Disclosure Agreement</em> /
              NDA), hal tersebut wajib disampaikan dan disepakati secara
              tertulis sejak tahap awal diskusi.
            </p>
          </section>

          <section>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 mb-3">
              6. Batasan Tanggung Jawab &amp; Hukum yang Berlaku
            </h2>
            <p>
              Syarat &amp; Ketentuan ini diatur dan ditafsirkan berdasarkan
              hukum Republik Indonesia. Segala perselisihan yang timbul akan
              diutamakan penyelesaiannya secara musyawarah mufakat melalui
              saluran resmi{" "}
              <strong className="text-zinc-900">{BRAND.emailAddress}</strong>{" "}
              sebelum menempuh jalur penyelesaian hukum sesuai yurisdiksi yang
              berlaku di Indonesia.
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
