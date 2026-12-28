import type { ProductLandingCMS, ProductPricingPlan } from "@/domain/types";

export type ProductLandingPreset = Pick<
  ProductLandingCMS,
  | "eyebrow"
  | "heroLead"
  | "heroHighlight"
  | "ctaPrimary"
  | "licenseId"
  | "licenseNote"
  | "capabilitiesTitle"
  | "capabilities"
  | "scenariosTitle"
  | "scenarios"
  | "onboardingSteps"
>;

export const PRODUCT_LANDING_PRESETS: Record<string, ProductLandingPreset> = {
  safron: {
    eyebrow: "Signature Product · Customize Business Super Tool",
    heroLead: "Tanpa Bentuk Baku. Dirancang Mengikuti",
    heroHighlight: "Anatomi Bisnis Anda.",
    ctaPrimary: "Pesan Safron",
    licenseId: "prime",
    licenseNote:
      "Rate card Safron disusun khusus setelah sesi konsultasi & briefing selesai—memastikan Anda hanya membayar sistem yang benar-benar dibutuhkan.",
    capabilitiesTitle: "Fondasi Arsitektur Super Tool",
    capabilities: [
      {
        code: "01",
        title: "Alur Kerja 100% Kustom",
        desc: "SOP, persetujuan bertingkat, dan aturan bisnis perusahaan diterjemahkan langsung ke dalam mesin sistem tanpa kompromi template kaku.",
      },
      {
        code: "02",
        title: "Pusat Komando Multi-Unit",
        desc: "Satukan operasional lintas cabang, gudang, keuangan, hingga SDM dalam satu dashboard eksekutif real-time.",
      },
      {
        code: "03",
        title: "Integrasi Ekosistem & API",
        desc: "Terhubung mulus dengan perangkat lunak akuntansi, payment gateway, WhatsApp Business, maupun sistem warisan perusahaan.",
      },
      {
        code: "04",
        title: "Skalabilitas & Keamanan Enterprise",
        desc: "Isolasi hak akses berbasis peran, pencatatan audit lengkap, dan arsitektur yang siap tumbuh mengikuti volume bisnis Anda.",
      },
    ],
    scenariosTitle: "Skenario Penerapan Safron",
    scenarios: [
      {
        sector: "Distribusi & Manufaktur",
        title: "Kontrol Stok, Pengadaan & Produksi Terintegrasi",
        outcome:
          "Menghilangkan rekap manual antar divisi dengan pelacakan status pesanan dan inventori secara real-time.",
      },
      {
        sector: "Holding & Multi-Cabang",
        title: "Konsolidasi Laporan Operasional & Keuangan",
        outcome:
          "Direksi memantau performa seluruh unit bisnis dalam satu layar presisi tanpa menunggu laporan bulanan.",
      },
      {
        sector: "Jasa & B2B Enterprise",
        title: "Portal Klien, Proyek & Penagihan Otomatis",
        outcome:
          "Mempercepat alur penawaran, eksekusi milestone, hingga pencatatan termin pembayaran secara transparan.",
      },
    ],
    onboardingSteps: [
      {
        step: "01",
        title: "Briefing & Bedah Alur",
        desc: "Memetakan alur kerja asli perusahaan serta titik hambatan operasional.",
      },
      {
        step: "02",
        title: "Blueprint & Rate Card",
        desc: "Menyusun cetak biru arsitektur, timeline milestone, dan penawaran transparan.",
      },
      {
        step: "03",
        title: "Rekayasa & Pendampingan",
        desc: "Pembangunan sistem presisi, rilis terkendali, dan pelatihan tim internal.",
      },
    ],
  },
  anise: {
    eyebrow: "SaaS Murni · Sistem Manajemen Pendidikan",
    heroLead: "Tata Kelola Akademik & Administrasi yang",
    heroHighlight: "Rapi & Terpadu.",
    ctaPrimary: "Pesan Anise",
    licenseId: "ordo",
    licenseNote:
      "Anise tersedia dalam skema langganan SaaS murni (Lisensi Ordo)—siap langsung digunakan tanpa perlu membangun sistem dari nol.",
    capabilitiesTitle: "Modul Inti Ekosistem Pendidikan",
    capabilities: [
      {
        code: "01",
        title: "PPDB & Basis Data Siswa",
        desc: "Pendaftaran peserta didik baru, arsip dokumen akademik, dan histori kelas tersimpan terpusat serta mudah diakses.",
      },
      {
        code: "02",
        title: "Jadwal, Presensi & Penilaian",
        desc: "Pengelolaan jadwal mengajar, absensi harian, hingga rekap rapor dan transkrip nilai secara otomatis.",
      },
      {
        code: "03",
        title: "Administrasi SPP & Keuangan",
        desc: "Pencatatan tagihan berkala, status pembayaran siswa, dan laporan kas lembaga pendidikan secara transparan.",
      },
      {
        code: "04",
        title: "Portal Guru & Wali Murid",
        desc: "Komunikasi resmi perkembangan belajar, pengumuman sekolah, dan kehadiran langsung dalam satu ruang digital.",
      },
    ],
    scenariosTitle: "Dirancang untuk Lembaga Pendidikan Modern",
    scenarios: [
      {
        sector: "Sekolah & Yayasan",
        title: "Standarisasi Operasional Lintas Jenjang",
        outcome:
          "Pengurus yayasan memantau data siswa, kehadiran, dan keuangan dari TK hingga SMA dalam satu sistem terpadu.",
      },
      {
        sector: "Lembaga Kursus & Pelatihan",
        title: "Manajemen Kelas, Instruktur & Sertifikasi",
        outcome:
          "Penjadwalan batch peserta, kehadiran, serta penerbitan evaluasi berjalan otomatis tanpa spreadsheet tersebar.",
      },
      {
        sector: "Pesantren & Boarding School",
        title: "Integrasi Akademik & Administrasi Asrama",
        outcome:
          "Memudahkan pencatatan administrasi santri dan keterbukaan informasi bersama orang tua.",
      },
    ],
    onboardingSteps: [
      {
        step: "01",
        title: "Demo & Pilih Kapasitas",
        desc: "Menyesuaikan paket langganan Ordo dengan jumlah siswa dan unit lembaga.",
      },
      {
        step: "02",
        title: "Migrasi Data Awal",
        desc: "Impor data siswa, guru, dan struktur kelas secara rapi dan cepat.",
      },
      {
        step: "03",
        title: "Aktivasi & Pelatihan",
        desc: "Tim operasional dan tenaga pengajar langsung siap mengoperasikan Anise.",
      },
    ],
  },
  clove: {
    eyebrow: "SaaS Murni · Point of Sale (POS) Modern",
    heroLead: "Transaksi Cepat, Stok Terkontrol, Laporan",
    heroHighlight: "Real-Time.",
    ctaPrimary: "Pesan Clove",
    licenseId: "ordo",
    licenseNote:
      "Clove hadir sebagai produk POS berbasis SaaS murni (Lisensi Ordo)—stabil, siap langsung operasional di kasir, dan terus diperbarui berkala.",
    capabilitiesTitle: "Dirancang untuk Kecepatan Kasir & Kontrol Pemilik",
    capabilities: [
      {
        code: "01",
        title: "Antarmuka Kasir Super Cepat",
        desc: "Proses transaksi dalam hitungan detik dengan dukungan berbagai metode pembayaran tunai, QRIS, kartu, dan split bill.",
      },
      {
        code: "02",
        title: "Kontrol Stok & Bahan Baku",
        desc: "Pengurangan stok otomatis setiap transaksi, peringatan stok menipis, serta histori keluar-masuk barang yang akurat.",
      },
      {
        code: "03",
        title: "Laporan Laba & Shift Real-Time",
        desc: "Pantau omzet harian, margin produk terlaris, dan rekonsiliasi shift kasir kapan saja tanpa menunggu tutup toko.",
      },
      {
        code: "04",
        title: "Siap Multi-Outlet",
        desc: "Kelola katalog harga, promo, dan performa puluhan cabang sekaligus dari satu dashboard terpusat.",
      },
    ],
    scenariosTitle: "Ideal untuk Operasional Ritel & F&B",
    scenarios: [
      {
        sector: "Kafe, Resto & F&B",
        title: "Alur Pesanan Kasir hingga Dapur Tanpa Hambatan",
        outcome:
          "Mempercepat antrean jam sibuk dengan pencatatan varian menu, meja, dan potongan resep bahan baku otomatis.",
      },
      {
        sector: "Ritel & Minimarket",
        title: "Scan Barcode & Akurasi Inventori Harian",
        outcome:
          "Meminimalkan selisih stok opname melalui pencatatan SKU presisi dan laporan pergerakan barang.",
      },
      {
        sector: "Jaringan Outlet & Franchise",
        title: "Monitoring Penjualan Lintas Cabang Real-Time",
        outcome:
          "Pemilik usaha membandingkan performa tiap cabang secara instan dari perangkat apa saja.",
      },
    ],
    onboardingSteps: [
      {
        step: "01",
        title: "Pemilihan Paket Ordo",
        desc: "Pilih jumlah outlet dan perangkat kasir sesuai skala bisnis Anda.",
      },
      {
        step: "02",
        title: "Setup Katalog & Perangkat",
        desc: "Pengaturan daftar produk, harga, printer struk, serta akun kasir.",
      },
      {
        step: "03",
        title: "Go-Live di Hari Pertama",
        desc: "Langsung bertransaksi dengan pemantauan performa penjualan real-time.",
      },
    ],
  },
  kardamom: {
    eyebrow: "Health Industries · Hybrid Clove + Safron",
    heroLead: "Super Tool Presisi untuk Ekosistem",
    heroHighlight: "Kesehatan.",
    ctaPrimary: "Pesan Kardamom",
    licenseId: "prime",
    licenseNote:
      "Kardamom menggabungkan ketangkasan POS Clove dan fleksibilitas kustomisasi Safron (Lisensi Prime) yang disesuaikan dengan alur medis serta farmasi Anda.",
    capabilitiesTitle: "Arsitektur Khusus Apotek, Klinik & Layanan Medis",
    capabilities: [
      {
        code: "01",
        title: "Manajemen Farmasi & Batch Obat",
        desc: "Pelacakan nomor batch, tanggal kedaluwarsa (FEFO), konversi satuan obat, serta racikan resep secara presisi.",
      },
      {
        code: "02",
        title: "Antrean, Pendaftaran & Rekam Medis",
        desc: "Alur pasien mulai dari registrasi, pemeriksaan dokter, hingga penebusan obat di farmasi dalam satu jalur mulus.",
      },
      {
        code: "03",
        title: "Kasir Medis & Penagihan Terintegrasi",
        desc: "Perhitungan tindakan medis, jasa dokter, obat, hingga pembayaran pasien dan pencatatan klaim secara transparan.",
      },
      {
        code: "04",
        title: "Kustomisasi SOP Klinik & Multi-Cabang",
        desc: "Disesuaikan dengan alur unik klinik pratama, klinik kecantikan, apotek jaringan, maupun laboratorium.",
      },
    ],
    scenariosTitle: "Skenario Penerapan di Industri Kesehatan",
    scenarios: [
      {
        sector: "Apotek & Jaringan Farmasi",
        title: "Pengendalian Obat, Resep & Peringatan Expired",
        outcome:
          "Mencegah kerugian akibat obat kedaluwarsa dan mempercepat layanan kasir farmasi dengan akurasi stok tinggi.",
      },
      {
        sector: "Klinik Pratama & Spesialis",
        title: "Sinkronisasi Front-Office, Dokter & Kasir",
        outcome:
          "Mengurangi waktu tunggu pasien melalui pencatatan rekam medis digital yang langsung terhubung ke farmasi.",
      },
      {
        sector: "Klinik Estetika & Wellness",
        title: "Riwayat Perawatan, Paket Layanan & Reservasi",
        outcome:
          "Memantau histori kunjungan pasien, sisa paket perawatan, serta komisi terapis/dokter secara akurat.",
      },
    ],
    onboardingSteps: [
      {
        step: "01",
        title: "Audit Alur Medis & Farmasi",
        desc: "Memetakan alur pendaftaran, dokter, apotek, dan pelaporan di fasilitas Anda.",
      },
      {
        step: "02",
        title: "Konfigurasi & Kustomisasi",
        desc: "Merakit modul Kardamom sesuai SOP layanan kesehatan dan struktur tarif.",
      },
      {
        step: "03",
        title: "Implementasi & Pelatihan Tim",
        desc: "Pendampingan langsung bagi staf front-office, apoteker, dan tenaga medis.",
      },
    ],
  },
  cinnamon: {
    eyebrow: "Premium Custom · Interactive Greeting Card",
    heroLead: "Kartu Ucapan & Undangan Digital Kelas",
    heroHighlight: "Eksklusif.",
    ctaPrimary: "Pesan Cinnamon",
    licenseId: "prime",
    licenseNote:
      "Cinnamon dirancang 100% personal tanpa template massal—tersedia dalam skema kustomisasi penuh (Prime) maupun kepemilikan lepas (Apex).",
    capabilitiesTitle: "Estetika Personal & Pengalaman Interaktif",
    capabilities: [
      {
        code: "01",
        title: "Desain Editorial Tanpa Template",
        desc: "Setiap kartu ucapan dan undangan dirangkai khusus mengikuti identitas merek, palet warna, dan karakter momen Anda.",
      },
      {
        code: "02",
        title: "Personalisasi Nama Penerima VIP",
        desc: "Setiap tamu, mitra bisnis, atau klien menerima tautan pribadi yang menyapa nama dan jabatan mereka secara elegan.",
      },
      {
        code: "03",
        title: "Interaksi Halus, RSVP & Buku Tamu",
        desc: "Dilengkapi konfirmasi kehadiran real-time, pesan ucapan terkurasi, integrasi kalender, hingga panduan lokasi acara.",
      },
      {
        code: "04",
        title: "Domain Eksklusif & Performa Instan",
        desc: "Tampil ringan dan sempurna di ponsel maupun desktop dengan tautan domain khusus berkelas korporat.",
      },
    ],
    scenariosTitle: "Momen Strategis untuk Cinnamon",
    scenarios: [
      {
        sector: "Korporat & Relasi VIP",
        title: "Ucapan Hari Raya, Anniversary & Apresiasi Mitra",
        outcome:
          "Meninggalkan kesan berkelas dan personal bagi klien strategis serta pemangku kepentingan perusahaan.",
      },
      {
        sector: "Acara Eksklusif & Peluncuran",
        title: "Undangan Digital Gala, Launching & Private Summit",
        outcome:
          "Memudahkan manajemen daftar tamu VIP, konfirmasi kehadiran (RSVP), dan informasi agenda dalam satu tautan elegan.",
      },
      {
        sector: "Perayaan Personal Premium",
        title: "Undangan Pernikahan & Momen Spesial Bespoke",
        outcome:
          "Menghadirkan pengalaman digital yang tenang, modern, dan dirancang khusus seperti karya editorial.",
      },
    ],
    onboardingSteps: [
      {
        step: "01",
        title: "Konsep & Arah Visual",
        desc: "Menentukan tema, nuansa warna, tipografi, dan alur interaksi kartu.",
      },
      {
        step: "02",
        title: "Desain & Rekayasa Interaktif",
        desc: "Pembuatan tampilan personal, animasi halus, serta integrasi daftar tamu.",
      },
      {
        step: "03",
        title: "Publikasi & Distribusi",
        desc: "Tautan personal siap dikirimkan kepada seluruh penerima VIP Anda.",
      },
    ],
  },
};

export const DEFAULT_PRICING_PLANS: Record<string, ProductPricingPlan[]> = {
  anise: [
    {
      id: "anise-starter",
      name: "Starter Sekolah",
      badge: "Unit Tunggal",
      price: "Rp 1.500.000",
      period: "/ bulan",
      description:
        "Ideal untuk satu unit sekolah atau lembaga kursus hingga 300 siswa aktif.",
      features: [
        "PPDB & Basis Data Siswa Terpusat",
        "Presensi, Jadwal & Penilaian Rapor",
        "Tagihan SPP & Rekap Kas",
        "Pembaruan Fitur & Dukungan Ordo",
      ],
      highlighted: false,
      ctaLabel: "Pilih Starter Sekolah",
    },
    {
      id: "anise-yayasan",
      name: "Growth Yayasan",
      badge: "Paling Populer",
      price: "Rp 3.250.000",
      period: "/ bulan",
      description:
        "Untuk yayasan dengan multi-jenjang dan kapasitas hingga 1.500 siswa aktif.",
      features: [
        "Seluruh Fitur Starter Sekolah",
        "Dashboard Konsolidasi Multi-Jenjang",
        "Portal Guru & Wali Murid Real-Time",
        "Migrasi Data Awal & Pelatihan Tim",
      ],
      highlighted: true,
      ctaLabel: "Pilih Growth Yayasan",
    },
    {
      id: "anise-institusi",
      name: "Institusi Skala Besar",
      badge: "Enterprise",
      price: "Hubungi Kami",
      period: "skema khusus",
      description:
        "Untuk jaringan sekolah besar atau kampus di atas 1.500 peserta didik.",
      features: [
        "Kapasitas Siswa & Unit Tanpa Batas",
        "Dedicated Onboarding & SLA Prioritas",
        "Backup Harian & Audit Keamanan",
        "Integrasi Payment Gateway Virtual Account",
      ],
      highlighted: false,
      ctaLabel: "Diskusikan Skala Institusi",
    },
  ],
  clove: [
    {
      id: "clove-single",
      name: "Single Outlet",
      badge: "Mulai Cepat",
      price: "Rp 450.000",
      period: "/ outlet / bulan",
      description:
        "Solusi kasir modern dan kontrol stok real-time untuk satu gerai aktif.",
      features: [
        "Kasir Cepat Multi-Pembayaran & QRIS",
        "Kontrol Stok & Peringatan Menipis",
        "Laporan Omzet & Shift Harian",
        "Pembaruan Berkala Lisensi Ordo",
      ],
      highlighted: false,
      ctaLabel: "Pilih Single Outlet",
    },
    {
      id: "clove-multi",
      name: "Multi-Outlet",
      badge: "Paling Populer",
      price: "Rp 1.250.000",
      period: "/ hingga 5 outlet / bulan",
      description:
        "Kendali terpusat stok, promo, dan laba lintas cabang secara real-time.",
      features: [
        "Seluruh Fitur Single Outlet",
        "Sinkronisasi Katalog & Harga Lintas Cabang",
        "Manajemen Resep Bahan Baku & Gudang",
        "Dashboard Perbandingan Performa Outlet",
      ],
      highlighted: true,
      ctaLabel: "Pilih Multi-Outlet",
    },
    {
      id: "clove-chain",
      name: "Jaringan & Franchise",
      badge: "Skala Besar",
      price: "Hubungi Kami",
      period: "per jaringan",
      description:
        "Untuk jaringan gerai di atas 5 outlet dengan kebutuhan kontrol royalty & pusat.",
      features: [
        "Akses Pemilik & Manajer Regional",
        "Pendampingan Setup Perangkat Kasir",
        "Dukungan Prioritas SLA 99,5%",
        "Pelatihan Berkala Staf Cabang Baru",
      ],
      highlighted: false,
      ctaLabel: "Diskusikan Jaringan Outlet",
    },
  ],
};

export const DEFAULT_PRODUCT_SECTORS: Record<string, string> = {
  safron: "Lintas Industri",
  anise: "Pendidikan",
  clove: "Ritel & F&B",
  kardamom: "Kesehatan",
  cinnamon: "Korporat & VIP",
};
