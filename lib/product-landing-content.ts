import type {
  DigitalProduct,
  ProductLandingCMS,
  ProductPricingPlan,
  ProductTypeKind,
} from "@/lib/helvetecha-data";

export type ProductLandingProfile = ProductLandingCMS;

export function resolveProductType(product: DigitalProduct): ProductTypeKind {
  if (
    product.productType === "SaaS" ||
    product.productType === "Customize SaaS" ||
    product.productType === "Jual Lepas"
  ) {
    return product.productType;
  }
  const lic = (product.license || "").toLowerCase();
  if (lic.includes("jual lepas") || lic.includes("apex")) return "Jual Lepas";
  if (lic.includes("customize") || lic.includes("prime")) return "Customize SaaS";
  if (lic.includes("saas") || lic.includes("ordo")) return "SaaS";
  return "Customize SaaS";
}

export function resolveLicenseScheme(product: DigitalProduct): string {
  if (product.licenseScheme) return product.licenseScheme;
  const lic = (product.license || "").toLowerCase();
  if (lic.includes("ordo")) return "Ordo";
  if (lic.includes("apex")) return "Apex";
  return "Prime";
}

export const STANDARD_SPEC_LABELS = [
  "Lisensi",
  "Jenis Produk",
  "Sektor",
] as const;

export function normalizeStandardSpecs(
  product: DigitalProduct
): { label: (typeof STANDARD_SPEC_LABELS)[number]; value: string }[] {
  const findVal = (keys: string[]) => {
    const found = (product.specs || []).find((s) =>
      keys.includes(s.label.trim().toLowerCase())
    );
    return found?.value?.trim() || "";
  };

  const defaultSectorMap: Record<string, string> = {
    safron: "Lintas Industri",
    anise: "Pendidikan",
    clove: "Ritel & F&B",
    kardamom: "Kesehatan",
    cinnamon: "Korporat & VIP",
  };

  return [
    {
      label: "Lisensi",
      value: findVal(["lisensi"]) || resolveLicenseScheme(product),
    },
    {
      label: "Jenis Produk",
      value:
        findVal(["jenis produk", "tipe"]) || resolveProductType(product),
    },
    {
      label: "Sektor",
      value:
        findVal(["sektor"]) ||
        defaultSectorMap[product.id.toLowerCase()] ||
        "Umum",
    },
  ];
}

export function shouldShowPricingTable(
  product: DigitalProduct,
  landing?: Partial<ProductLandingCMS>
): boolean {
  const type = resolveProductType(product);
  if (type === "SaaS") return true;
  if (type === "Jual Lepas") {
    return Boolean(landing?.showPricingTable ?? product.landingCms?.showPricingTable);
  }
  return false;
}

const DEFAULT_PRICING_PLANS: Record<string, ProductPricingPlan[]> = {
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

function buildGenericPricingPlans(
  product: DigitalProduct
): ProductPricingPlan[] {
  const type = resolveProductType(product);
  const isOneTime = type === "Jual Lepas";
  return [
    {
      id: `${product.id}-standard`,
      name: isOneTime ? "Lisensi Standar" : "Paket Dasar",
      badge: isOneTime ? "Pembelian Putus" : "Mulai Cepat",
      price: isOneTime ? "Rp 25.000.000" : "Rp 750.000",
      period: isOneTime ? "sekali bayar" : "/ bulan",
      description: isOneTime
        ? `Serah terima sistem ${product.title} siap operasional untuk satu entitas bisnis.`
        : `Paket langganan ${product.title} siap pakai untuk tim operasional inti.`,
      features: [
        `Akses penuh modul inti ${product.title}`,
        "Dokumentasi & panduan penggunaan resmi",
        isOneTime
          ? "Hak guna komersial penuh milik klien"
          : "Pembaruan fitur & pemeliharaan berkala",
      ],
      highlighted: false,
      ctaLabel: `Pilih ${isOneTime ? "Lisensi Standar" : "Paket Dasar"}`,
    },
    {
      id: `${product.id}-pro`,
      name: isOneTime ? "Lisensi Enterprise" : "Paket Bisnis",
      badge: "Rekomendasi",
      price: isOneTime ? "Rp 45.000.000" : "Rp 1.950.000",
      period: isOneTime ? "sekali bayar" : "/ bulan",
      description: isOneTime
        ? `Serah terima penuh ${product.title} disertai pendampingan instalasi & pelatihan tim.`
        : `Kapasitas penuh ${product.title} untuk operasional multi-cabang dan tim bertumbuh.`,
      features: [
        "Seluruh fitur paket sebelumnya",
        "Pendampingan migrasi data & pelatihan tim",
        "Dukungan teknis prioritas sesuai SLA",
      ],
      highlighted: true,
      ctaLabel: `Pilih ${isOneTime ? "Lisensi Enterprise" : "Paket Bisnis"}`,
    },
  ];
}

const PRODUCT_PROFILES: Record<
  string,
  Omit<
    ProductLandingCMS,
    | "ctaSecondary"
    | "capabilitiesEyebrow"
    | "scenariosEyebrow"
    | "showPricingTable"
    | "pricingEyebrow"
    | "pricingTitle"
    | "pricingSubtitle"
    | "pricingPlans"
    | "onboardingEyebrow"
    | "onboardingTitle"
    | "closingHeadline"
    | "closingDescription"
    | "waTemplate"
    | "emailSubject"
    | "emailBody"
  >
> = {
  safron: {
    eyebrow: "Signature Product · Customize Business Super Tool",
    heroLead: "Tanpa Bentuk Baku. Dirancang Mengikuti",
    heroHighlight: "Anatomi Bisnis Anda.",
    ctaPrimary: "Jadwalkan Briefing Safron",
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
    ctaPrimary: "Ajukan Demo Anise",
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
    ctaPrimary: "Coba & Diskusikan Clove",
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
    ctaPrimary: "Konsultasi Kardamom",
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
    ctaPrimary: "Rancang Cinnamon Anda",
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

export function getProductLandingProfile(
  product: DigitalProduct,
  legalName = "PT Helvetecha Digital Solusi"
): ProductLandingCMS {
  const key = product.id.toLowerCase();
  const preset = PRODUCT_PROFILES[key];
  const resolvedType = resolveProductType(product);
  const resolvedScheme = resolveLicenseScheme(product);

  const isOrdo = resolvedScheme.toLowerCase() === "ordo";
  const isApex = resolvedScheme.toLowerCase() === "apex";
  const defaultPlans =
    DEFAULT_PRICING_PLANS[key] || buildGenericPricingPlans(product);

  const base: ProductLandingCMS = preset
    ? {
        ...preset,
        licenseId: isOrdo ? "ordo" : isApex ? "apex" : "prime",
        ctaSecondary: "Lihat Fitur",
        capabilitiesEyebrow: "Kapabilitas & Modul Inti",
        scenariosEyebrow: "Penerapan Nyata",
        showPricingTable: resolvedType === "SaaS",
        pricingEyebrow: "Skema Harga Transparan",
        pricingTitle: `Paket & Investasi ${product.title}`,
        pricingSubtitle:
          resolvedType === "Jual Lepas"
            ? `Skema pembelian putus (Apex · Jual Lepas) untuk ${product.title} tanpa ikatan langganan bulanan.`
            : `Pilih paket berlangganan ${resolvedScheme} yang paling sesuai dengan kapasitas operasional Anda.`,
        pricingPlans: defaultPlans,
        onboardingEyebrow: "Alur Memulai",
        onboardingTitle: `3 Tahap Implementasi ${product.title}`,
        closingHeadline: `Siap Menerapkan ${product.title} di Operasional Bisnis Anda?`,
        closingDescription: `Mulai sesi diskusi singkat bersama tim konsultan & engineer ${legalName} untuk melihat kecocokan ${product.title} dengan alur kerja Anda.`,
        waTemplate: `Halo Tim Helvetecha,\n\nSaya telah melihat halaman produk ${product.title} (${product.license}) dan ingin menjadwalkan diskusi / demo untuk kebutuhan bisnis kami.\n\nNama:\nBisnis / Instansi:\nKebutuhan Singkat:\n\nTerima kasih.`,
        emailSubject: `Diskusi & Demo Product Line ${product.title} — Helvetecha`,
        emailBody: `Halo Tim Helvetecha,\n\nSaya tertarik mempelajari lebih lanjut mengenai ${product.title} (${product.subtitle}) untuk mendukung operasional bisnis kami.\n\nNama:\nBisnis / Instansi:\nNomor WhatsApp:\nGambaran Kebutuhan:\n\nTerima kasih.`,
      }
    : {
        eyebrow: `${product.badge} · ${product.license}`,
        heroLead: product.subtitle,
        heroHighlight: `${product.title}.`,
        ctaPrimary: `Pesan ${product.title}`,
        ctaSecondary: "Lihat Fitur",
        licenseId: isOrdo ? "ordo" : isApex ? "apex" : "prime",
        licenseNote: `Tersedia dalam skema ${product.license} dengan standar rekayasa presisi ${legalName}.`,
        capabilitiesEyebrow: "Kapabilitas & Modul Inti",
        capabilitiesTitle: `Kapabilitas Utama ${product.title}`,
        capabilities: (product.features.length > 0
          ? product.features
          : ["Arsitektur Modern", "Performa Presisi", "Keamanan Data"]
        ).map((feat, idx) => ({
          code: String(idx + 1).padStart(2, "0"),
          title: feat,
          desc: `Dirancang terintegrasi pada lini ${product.title} untuk mendukung operasional bisnis secara optimal dan terukur.`,
        })),
        scenariosEyebrow: "Penerapan Nyata",
        scenariosTitle: `Penerapan ${product.title}`,
        scenarios: [
          {
            sector: "Operasional Bisnis",
            title: `Implementasi ${product.title} Berbasis Alur Kerja`,
            outcome: product.description,
          },
        ],
        showPricingTable: resolvedType === "SaaS",
        pricingEyebrow: "Skema Harga Transparan",
        pricingTitle: `Paket & Investasi ${product.title}`,
        pricingSubtitle:
          resolvedType === "Jual Lepas"
            ? `Skema pembelian putus (Jual Lepas) untuk ${product.title} tanpa ikatan langganan bulanan.`
            : `Pilih paket berlangganan ${resolvedScheme} yang paling sesuai dengan kapasitas operasional Anda.`,
        pricingPlans: defaultPlans,
        onboardingEyebrow: "Alur Memulai",
        onboardingTitle: `3 Tahap Implementasi ${product.title}`,
        onboardingSteps: [
          {
            step: "01",
            title: "Diskusi Kebutuhan",
            desc: "Memetakan kebutuhan operasional dan target bisnis Anda.",
          },
          {
            step: "02",
            title: "Konfigurasi Sistem",
            desc: `Menyiapkan ${product.title} sesuai skala dan skema lisensi pilihan.`,
          },
          {
            step: "03",
            title: "Rilis & Pendampingan",
            desc: "Implementasi terkendali disertai pelatihan untuk tim internal Anda.",
          },
        ],
        closingHeadline: `Siap Menerapkan ${product.title} di Operasional Bisnis Anda?`,
        closingDescription: `Mulai sesi diskusi singkat bersama tim konsultan & engineer ${legalName} untuk melihat kecocokan ${product.title} dengan alur kerja Anda.`,
        waTemplate: `Halo Tim Helvetecha,\n\nSaya telah melihat halaman produk ${product.title} (${product.license}) dan ingin menjadwalkan diskusi untuk kebutuhan bisnis kami.\n\nNama:\nBisnis / Instansi:\nKebutuhan Singkat:\n\nTerima kasih.`,
        emailSubject: `Diskusi & Demo Product Line ${product.title} — Helvetecha`,
        emailBody: `Halo Tim Helvetecha,\n\nSaya tertarik mempelajari lebih lanjut mengenai ${product.title} (${product.subtitle}) untuk mendukung operasional bisnis kami.\n\nNama:\nBisnis / Instansi:\nNomor WhatsApp:\nGambaran Kebutuhan:\n\nTerima kasih.`,
      };

  const override = product.landingCms;
  if (!override || Object.keys(override).length === 0) {
    return base;
  }

  return {
    ...base,
    ...override,
    showPricingTable:
      resolvedType === "SaaS"
        ? true
        : resolvedType === "Customize SaaS"
          ? false
          : Boolean(override.showPricingTable),
    capabilities:
      Array.isArray(override.capabilities) && override.capabilities.length > 0
        ? override.capabilities
        : base.capabilities,
    scenarios:
      Array.isArray(override.scenarios) && override.scenarios.length > 0
        ? override.scenarios
        : base.scenarios,
    pricingPlans:
      Array.isArray(override.pricingPlans) && override.pricingPlans.length > 0
        ? override.pricingPlans
        : base.pricingPlans,
    onboardingSteps:
      Array.isArray(override.onboardingSteps) &&
      override.onboardingSteps.length > 0
        ? override.onboardingSteps
        : base.onboardingSteps,
  };
}

export function buildProductSubdomainUrl(slug: string): string {
  if (typeof window === "undefined") {
    return `/p/${slug}`;
  }

  const { protocol, host } = window.location;
  const [rawHostname, port] = host.split(":");
  const hostname = rawHostname.toLowerCase();
  const portSuffix = port ? `:${port}` : "";

  // Local development: localhost or *.localhost -> <slug>.localhost:3000
  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    return `${protocol}//${slug}.localhost${portSuffix}`;
  }

  // Raw IP fallback (e.g. 127.0.0.1) -> /p/<slug>
  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
    return `/p/${slug}`;
  }

  // Production domain: helvetecha.com or <sub>.helvetecha.com -> <slug>.helvetecha.com
  const parts = hostname.split(".");
  const rootDomain =
    parts.length >= 3 ? parts.slice(1).join(".") : hostname;
  return `${protocol}//${slug}.${rootDomain}${portSuffix}`;
}

export function buildMainSiteUrl(): string {
  if (typeof window === "undefined") {
    return "/";
  }

  const { protocol, host } = window.location;
  const [rawHostname, port] = host.split(":");
  const hostname = rawHostname.toLowerCase();
  const portSuffix = port ? `:${port}` : "";

  if (hostname.endsWith(".localhost")) {
    return `${protocol}//localhost${portSuffix}`;
  }

  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname) || hostname === "localhost") {
    return "/";
  }

  const parts = hostname.split(".");
  if (parts.length >= 3) {
    return `${protocol}//${parts.slice(1).join(".")}${portSuffix}`;
  }

  return "/";
}
