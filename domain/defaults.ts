import type {
  CaseStudy,
  DigitalProduct,
  EditorialDocument,
  LicenseTier,
  NavMenuItem,
  PartnershipPrinciple,
  SiteCMSData,
  StrategicPartner,
  WorkflowStep,
} from "@/domain/types";

export const NAV_ITEMS: NavMenuItem[] = [
  { id: "produk", index: "01", label: "Produk" },
  { id: "partnership", index: "02", label: "Partnership" },
  { id: "kebijakan", index: "03", label: "Kebijakan" },
  { id: "dokumentasi", index: "04", label: "Dokumentasi" },
];

export const DEFAULT_LICENSE_TIERS: LicenseTier[] = [
  {
    id: "ordo",
    index: "01",
    licenseName: "Ordo",
    productType: "SaaS",
    tagline: "Sistem Siap Pakai & Terkelola",
    description:
      "Lisensi langganan perangkat lunak murni yang siap langsung dioperasikan, stabil, dan terus mendapatkan pembaruan berkala.",
    icon: "layers",
    highlights: [
      "Siap pakai tanpa proses pembangunan dari nol",
      "Pembaruan fitur & pemeliharaan berkala",
      "Skema berlangganan yang terukur",
      "Tersedia pada lini Anise & Clove",
    ],
  },
  {
    id: "prime",
    index: "02",
    licenseName: "Prime",
    productType: "Customize SaaS",
    tagline: "Kustomisasi Mengikuti Alur Bisnis",
    description:
      "Lisensi untuk sistem adaptif yang dirancang dan disesuaikan khusus mengikuti alur operasional unik perusahaan Anda.",
    icon: "sliders",
    highlights: [
      "Arsitektur fleksibel tanpa template kaku",
      "Rate card disusun pasca konsultasi & briefing",
      "Pendampingan operasional & integrasi khusus",
      "Tersedia pada lini Safron, Kardamom & Cinnamon",
    ],
  },
  {
    id: "apex",
    index: "03",
    licenseName: "Apex",
    productType: "Jual Lepas",
    tagline: "Pembelian Putus & Kontrol Penuh",
    description:
      "Lisensi pembelian lepas (non-kemitraan) bagi klien yang menginginkan serah terima sistem utuh dengan kendali penuh.",
    icon: "key",
    highlights: [
      "Skema transaksi putus tanpa ikatan langganan",
      "Hak guna komersial penuh milik klien",
      "Serah terima dokumentasi & panduan teknis",
      "Tersedia sesuai kelayakan fungsi & ruang lingkup",
    ],
  },
];

export const DEFAULT_PRODUCTS: DigitalProduct[] = [
  {
    id: "safron",
    index: "PL-01",
    badge: "Signature · Prime",
    license: "Prime (Customize SaaS)",
    licenseScheme: "Prime",
    productType: "Customize SaaS",
    title: "Safron",
    subtitle: "Customize Business Super Tool — Karya Utama Helvetecha",
    description:
      "Signature product Helvetecha tanpa bentuk baku. Dirancang sebagai 'super tool' yang sepenuhnya mengikuti anatomi operasional bisnis Anda—rate card baru disusun setelah sesi konsultasi dan briefing selesai.",
    price: "Pasca Konsultasi & Briefing",
    shortPrice: "By Briefing",
    image: "/images/banner_safron.webp",
    video: "/videos/safron.mp4",
    poster: "/images/proj_aura.webp",
    icon: "layers",
    features: [
      "Signature Product Helvetecha",
      "Bentuk Super & Fleksibel",
      "Rate Card Pasca Briefing",
      "Lisensi Prime",
    ],
    specs: [
      { label: "Lisensi", value: "Prime" },
      { label: "Jenis Produk", value: "Customize SaaS" },
      { label: "Sektor", value: "Lintas Industri" },
    ],
  },
  {
    id: "anise",
    index: "PL-02",
    badge: "SaaS · Ordo",
    license: "Ordo (SaaS Murni)",
    licenseScheme: "Ordo",
    productType: "SaaS",
    title: "Anise",
    subtitle: "Sistem Manajemen Pendidikan Terpadu",
    description:
      "Lini produk SaaS murni dari Helvetecha yang dirancang khusus untuk menyederhanakan tata kelola akademik, administrasi, dan operasional lembaga pendidikan secara modern dan terstruktur.",
    price: "Skema SaaS Ordo",
    shortPrice: "SaaS",
    image: "/images/banner_anise.webp",
    video: "/videos/anise.mp4",
    poster: "/images/prod_dashboard.webp",
    icon: "zap",
    features: [
      "SaaS Murni Siap Pakai",
      "Manajemen Akademik & Siswa",
      "Administrasi Terpusat",
      "Lisensi Ordo",
    ],
    specs: [
      { label: "Lisensi", value: "Ordo" },
      { label: "Jenis Produk", value: "SaaS" },
      { label: "Sektor", value: "Pendidikan" },
    ],
  },
  {
    id: "clove",
    index: "PL-03",
    badge: "SaaS · Ordo",
    license: "Ordo (SaaS Murni)",
    licenseScheme: "Ordo",
    productType: "SaaS",
    title: "Clove",
    subtitle: "Point of Sale (POS) Modern & Presisi",
    description:
      "Lini produk POS berbasis SaaS murni untuk mempercepat transaksi, pencatatan inventori, dan pemantauan performa penjualan harian bisnis Anda secara real-time.",
    price: "Skema SaaS Ordo",
    shortPrice: "SaaS",
    image: "/images/banner_clove.webp",
    video: "/videos/clove.mp4",
    poster: "/images/prod_ecommerce.webp",
    icon: "zap",
    features: [
      "SaaS Murni Siap Pakai",
      "Kasir & Transaksi Real-Time",
      "Kontrol Stok & Laporan",
      "Lisensi Ordo",
    ],
    specs: [
      { label: "Lisensi", value: "Ordo" },
      { label: "Jenis Produk", value: "SaaS" },
      { label: "Sektor", value: "Ritel & F&B" },
    ],
  },
  {
    id: "kardamom",
    index: "PL-04",
    badge: "Health · Prime",
    license: "Prime (Customize SaaS)",
    licenseScheme: "Prime",
    productType: "Customize SaaS",
    title: "Kardamom",
    subtitle: "Health Industries Super Tools",
    description:
      "Menggabungkan ketangkasan Clove dan fleksibilitas Safron yang disegmentasikan khusus untuk industri kesehatan—mulai dari apotek, klinik, hingga operasional layanan medis terintegrasi.",
    price: "Pasca Konsultasi & Briefing",
    shortPrice: "Health",
    image: "/images/banner_kardamom.webp",
    video: "/videos/kardamom.mp4",
    poster: "/images/prod_db.webp",
    icon: "database",
    features: [
      "Khusus Apotek & Klinik",
      "Hybrid Clove + Safron",
      "Alur Medis & Farmasi",
      "Lisensi Prime",
    ],
    specs: [
      { label: "Lisensi", value: "Prime" },
      { label: "Jenis Produk", value: "Customize SaaS" },
      { label: "Sektor", value: "Kesehatan" },
    ],
  },
  {
    id: "cinnamon",
    index: "PL-05",
    badge: "Premium · Custom",
    license: "Prime / Apex",
    licenseScheme: "Prime",
    productType: "Customize SaaS",
    title: "Cinnamon",
    subtitle: "Customize Premium Greeting Card",
    description:
      "Pengalaman kartu ucapan digital dan interaktif kelas premium yang dikustomisasi penuh—dirancang dengan estetika personal untuk momen korporat, undangan eksklusif, dan relasi strategis.",
    price: "Kustomisasi Premium",
    shortPrice: "Premium",
    image: "/images/banner_cinnamon.webp",
    video: "/videos/cinnamon.mp4",
    poster: "/images/proj_epsilon.webp",
    icon: "layers",
    features: [
      "Desain Personal & Eksklusif",
      "Interaktif & Elegan",
      "Cocok untuk Korporat & VIP",
      "Lisensi Prime / Apex",
    ],
    specs: [
      { label: "Lisensi", value: "Prime" },
      { label: "Jenis Produk", value: "Customize SaaS" },
      { label: "Sektor", value: "Korporat & VIP" },
    ],
  },
];

export const DEFAULT_WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Diskusi & Pitching",
    headline: "Membedah Anatomi & Alur Bisnis Anda",
    desc: "Perancangan strategi awal dan analisa kebutuhan.",
    detailPrimary:
      "Kami memulai setiap kemitraan dengan mendengarkan secara mendalam bagaimana bisnis Anda benar-benar berjalan—bukan langsung menyodorkan paket atau template kaku. Di tahap ini kita memetakan hambatan operasional, titik kebocoran efisiensi, dan target pertumbuhan jangka panjang.",
    detailSecondary:
      "Hasil akhir tahap ini adalah peta strategi awal, rekomendasi lini produk (Ordo, Prime, atau Apex), serta gambaran arsitektur sistem yang paling relevan sebelum masuk ke pembahasan biaya dan timeline.",
  },
  {
    step: "02",
    title: "Kesepakatan",
    headline: "Transparansi Ruang Lingkup, Rate Card & Timeline",
    desc: "Negosiasi harga, timeline, dan konsep operasional.",
    detailPrimary:
      "Karena setiap bisnis memiliki kompleksitas yang unik, rate card Helvetecha baru disusun secara spesifik setelah sesi briefing selesai. Seluruh ruang lingkup fitur, pembagian hak guna, serta skema pembiayaan disepakati secara terbuka tanpa biaya tersembunyi.",
    detailSecondary:
      "Setelah kesepakatan ditandatangani, Anda menerima dokumen konsep operasional final, jadwal milestone pengerjaan yang terukur, serta saluran komunikasi langsung dengan tim inti yang menangani proyek Anda.",
  },
  {
    step: "03",
    title: "Eksekusi",
    headline: "Rekayasa Sistem Presisi dengan Pengawasan Ketat",
    desc: "Pengembangan sistem, visual, dan pengawasan ketat.",
    detailPrimary:
      "Tim engineer dan desainer Helvetecha mulai membangun fondasi backend, antarmuka pengguna, dan alur otomatisasi sesuai blueprint yang telah disetujui. Setiap modul dikembangkan dengan standar keamanan data dan performa produksi sejak hari pertama.",
    detailSecondary:
      "Anda tidak perlu menunggu sampai proyek selesai untuk melihat hasilnya—kemajuan pengerjaan dilaporkan secara berkala di setiap milestone agar arah pengembangan tetap 100% selaras dengan realita lapangan bisnis Anda.",
  },
  {
    step: "04",
    title: "Pengaplikasian",
    headline: "Rilis Terkendali, Uji Fungsionalitas & Validasi",
    desc: "Rilis, evaluasi awal, dan testing fungsionalitas.",
    detailPrimary:
      "Sistem diluncurkan ke lingkungan operasional Anda secara bertahap dan terkendali. Kami mendampingi proses migrasi data awal, pengujian beban nyata, serta memastikan seluruh tim internal Anda nyaman mengoperasikan sistem baru tanpa gangguan bisnis.",
    detailSecondary:
      "Evaluasi pasca-rilis dilakukan secara langsung untuk menangkap detail penyesuaian minor di lapangan, memastikan setiap alur kerja benar-benar berjalan mulus sesuai ekspektasi.",
  },
  {
    step: "05",
    title: "Pengembangan",
    headline: "Pelatihan Lanjutan & Eskalasi Kapasitas Sistem",
    desc: "Pelatihan tambahan dan eskalasi kapasitas.",
    detailPrimary:
      "Peluncuran bukanlah akhir dari kemitraan kita. Seiring pertumbuhan volume transaksi, cabang, maupun tim Anda, sistem yang dirancang Helvetecha siap diekspansi dengan modul baru, integrasi tambahan, dan peningkatan kapasitas infrastruktur.",
    detailSecondary:
      "Kami menyediakan sesi pelatihan berkala bagi personel baru serta dukungan teknis berkelanjutan agar teknologi selalu menjadi akselerator—bukan penghambat—pertumbuhan bisnis Anda.",
  },
];

export const DEFAULT_PRINCIPLES: PartnershipPrinciple[] = [
  {
    index: "01",
    title: "Berbasis Kemitraan",
    icon: "handshake",
    content:
      "Helvetecha bekerja dengan landasan kemitraan jangka panjang, namun tetap fleksibel menyesuaikan jenis produk yang Anda pilih.",
    notes: [
      "Prime (Customize SaaS — Safron, Kardamom, Cinnamon): berbasis kemitraan & pengembangan berkelanjutan.",
      "Ordo (SaaS Murni — Anise, Clove): skema berlangganan siap pakai tanpa ikatan proyek custom.",
      "Apex (Jual Lepas): pembelian putus non-kemitraan apabila fungsi dan ruang lingkup memungkinkan.",
    ],
  },
  {
    index: "02",
    title: "Harga Berbasis Kebutuhan",
    icon: "dollar",
    content:
      "Struktur biaya disesuaikan secara proporsional dengan kategori produk dan kompleksitas operasional bisnis Anda.",
    notes: [
      "Prime (Customize SaaS) & Apex (Jual Lepas): tidak ada daftar harga baku—rate card baru disusun setelah sesi konsultasi & briefing selesai.",
      "Ordo (SaaS Murni — Anise & Clove): menggunakan skema paket langganan terukur sesuai kapasitas pengguna.",
    ],
  },
  {
    index: "03",
    title: "Hak Cipta & Orisinalitas",
    icon: "copyright",
    content:
      "Seluruh karya, arsitektur, dan sistem yang dibangun Helvetecha 100% orisinil dengan batas hak guna yang jelas per jenis lisensi.",
    notes: [
      "Ordo & Prime: hak guna komersial diberikan sesuai masa lisensi; hak cipta mesin inti tetap milik Helvetecha.",
      "Apex (Jual Lepas): hak guna komersial penuh & ruang lingkup serah terima kode diatur eksplisit dalam kontrak putus.",
    ],
  },
  {
    index: "04",
    title: "Publikasi Kemitraan",
    icon: "check",
    content:
      "Seluruh mitra dan proyek pilot produk baru akan dideklarasikan sebagai partner resmi sebagai bentuk validasi serta penghargaan atas kolaborasi. Jika membutuhkan kerahasiaan (NDA), wajib didiskusikan sejak awal.",
  },
];

export const DEFAULT_DOCUMENTS: EditorialDocument[] = [
  {
    id: "company-profile-deck",
    category: "publikasi",
    categoryLabel: "Publikasi & Profil",
    format: "PDF · 16 Hal",
    edition: "Edisi 2026",
    title: "Company Profile & Capabilities Deck",
    summary:
      "Profil resmi PT Helvetecha Digital Solusi, pendekatan boutique systems engineering, kapasitas tim inti, serta tata kelola kemitraan jangka panjang.",
    keyPoints: [
      "Ringkasan identitas badan hukum & DNA Born Perfected",
      "Peta kapabilitas konsultasi bisnis dan rekayasa sistem",
      "Siap dibagikan untuk rapat internal manajemen & direksi",
    ],
  },
  {
    id: "insight-generic-vs-bespoke",
    category: "publikasi",
    categoryLabel: "Executive Insight",
    format: "Whitepaper · 12 Hal",
    edition: "Riset Bisnis",
    title: "Mengapa Sistem Generik Membatasi Pertumbuhan Bisnis",
    summary:
      "Analisa strategis mengenai biaya tersembunyi perangkat lunak kaku dibanding arsitektur sistem khusus yang mengikuti alur operasional unik perusahaan.",
    keyPoints: [
      "Audit friksi operasional akibat proses kerja yang dipaksa ikut software",
      "Perbandingan ROI antara SaaS murni (Ordo) vs Customize SaaS (Prime)",
      "Kerangka pengambilan keputusan transformasi sistem untuk pemilik bisnis",
    ],
  },
  {
    id: "product-line-lookbook",
    category: "product-line",
    categoryLabel: "Majalah Produk",
    format: "Lookbook · 24 Hal",
    edition: "5 Product Line",
    title: "Helvetecha Product Line Lookbook",
    summary:
      "Katalog menyeluruh 5 lini produk Helvetecha—Safron, Anise, Clove, Kardamom, dan Cinnamon—lengkap dengan skenario penerapan di tiap industri.",
    keyPoints: [
      "Perbandingan mendalam fitur & target sektor setiap lini produk",
      "Contoh alur penggunaan pada pendidikan, ritel POS, kesehatan, dan korporat",
      "Panduan memilih jalur implementasi yang paling efisien",
    ],
  },
  {
    id: "super-tool-architecture-brief",
    category: "product-line",
    categoryLabel: "Panduan Produk",
    format: "Brief · 10 Hal",
    edition: "Safron & Kardamom",
    title: "Arsitektur Super Tool: Safron & Kardamom",
    summary:
      "Penjelasan konsep 'Super Tool' tanpa bentuk baku pada Safron (bisnis umum) dan Kardamom (apotek, klinik, dan ekosistem kesehatan).",
    keyPoints: [
      "Bagaimana modul inti dirakit ulang mengikuti alur kerja spesifik klien",
      "Standar keamanan data, isolasi sistem, dan skalabilitas cabang",
      "Alur pendampingan operasional dan pelatihan tim internal",
    ],
  },
  {
    id: "payment-ratecard-guide",
    category: "pembayaran",
    categoryLabel: "Kebijakan Pembayaran",
    format: "Panduan · 8 Hal",
    edition: "Finance & Procurement",
    title: "Panduan Skema Pembayaran, Termin & Rate Card",
    summary:
      "Penjelasan transparan mengenai penyusunan rate card pasca briefing (Prime & Apex), struktur termin berbasis milestone, serta langganan Ordo.",
    keyPoints: [
      "Mekanisme transparansi biaya tanpa harga tersembunyi",
      "Struktur termin pembayaran terikat progres milestone nyata",
      "Rincian perbandingan skema langganan Ordo vs proyek Prime & Apex",
    ],
  },
  {
    id: "licensing-nda-handbook",
    category: "pembayaran",
    categoryLabel: "Lisensi & Kepatuhan",
    format: "Handbook · 9 Hal",
    edition: "Legal & IT",
    title: "Panduan Lisensi, NDA & Serah Terima Sistem",
    summary:
      "Dokumen rujukan bagi tim legal dan procurement mengenai batas hak guna Ordo/Prime/Apex, prosedur NDA tertulis, serta serah terima dokumentasi.",
    keyPoints: [
      "Matriks hak guna komersial & hak kekayaan intelektual per lisensi",
      "Prosedur pengajuan kerahasiaan (NDA) sebelum tahap diskusi teknis",
      "Standar SLA uptime 99,5%, backup harian, dan garansi pasca rilis",
    ],
  },
];

export const DEFAULT_GENESIS_ARCHIVE: CaseStudy[] = [
  {
    index: "GS-01",
    badge: "Genesis · Pilot RnD",
    productLine: "Safron",
    title: "Aura Commerce Ecosystem",
    category: "Sistem Terintegrasi",
    desc: "Pengembangan arsitektur e-commerce multi-vendor dengan sistem analitik real-time sebagai ruang validasi modul perdagangan pada lini Safron.",
    image: "/images/proj_aura.webp",
  },
  {
    index: "GS-02",
    badge: "Genesis · Portfolio",
    productLine: "Anise / Core",
    title: "Nexus Data Dashboard",
    category: "Pusat Data",
    desc: "Pembuatan dashboard analitik internal perusahaan dengan visualisasi performa operasional real-time dan tata kelola akses terpusat.",
    image: "/images/proj_nexus.webp",
  },
  {
    index: "GS-03",
    badge: "Genesis · Portfolio",
    productLine: "Cinnamon / Strategy",
    title: "Epsilon Interactive Experience",
    category: "Pengalaman Digital",
    desc: "Kampanye dan pengalaman digital interaktif berdesain eksklusif yang meningkatkan keterlibatan dan retensi audiens korporat.",
    image: "/images/proj_epsilon.webp",
  },
];

export const DEFAULT_PARTNERS: StrategicPartner[] = [
  { code: "01", name: "Acme Corp", sector: "Digital Commerce" },
  { code: "02", name: "Vertex Labs", sector: "Research & Dev" },
  { code: "03", name: "Pulse Digital", sector: "Media Agency" },
  { code: "04", name: "NovaTech", sector: "Tech Solutions" },
  { code: "05", name: "Orbit Studio", sector: "Creative Studio" },
  { code: "06", name: "Forge Inc", sector: "Manufacturing" },
  { code: "07", name: "Helix Systems", sector: "Cloud Infra" },
];

export const DEFAULT_CMS_DATA: SiteCMSData = {
  updatedAt: "2026-12-27T05:30:00+07:00",
  brand: {
    wordmarkPrefix: "helve",
    wordmarkAccent: "techa",
    logoSvg: "",
    logoColor: "#059669",
    legalName: "PT Helvetecha Digital Solusi",
    dnaTitle: "Born Perfected",
    slogan: "i don't think you are more perfect than helvetecha",
    waNumber: "081931315944",
    waConsultTemplate:
      "Halo Tim Helvetecha,\n\nSaya ingin berkonsultasi mengenai perancangan sistem digital / produk Helvetecha untuk bisnis kami.\n\nNama:\nBisnis / Instansi:\nKebutuhan Singkat:\n\nTerima kasih.",
    waComplaintTemplate:
      "Halo Tim Kebijakan & Legal Helvetecha,\n\nSaya ingin menyampaikan aduan / klarifikasi terkait layanan atau kebijakan Helvetecha.\n\nNama:\nBisnis / Instansi:\nKategori Aduan (Privasi / Lisensi / Layanan):\nUraian Singkat:\n\nTerima kasih.",
    emailAddress: "support@helvetecha.tech",
    emailConsultSubject: "Konsultasi Sistem Digital & Produk Helvetecha",
    emailConsultBody:
      "Halo Tim Helvetecha,\n\nSaya tertarik untuk berdiskusi mengenai perancangan sistem digital maupun lini produk Helvetecha untuk mendukung operasional bisnis kami.\n\nNama:\nNama Bisnis / Instansi:\nNomor WhatsApp:\nGambaran Kebutuhan:\n\nMohon informasi jadwal sesi konsultasi yang tersedia. Terima kasih.",
    emailComplaintSubject: "Aduan & Klarifikasi Kebijakan — Helvetecha",
    emailComplaintBody:
      "Halo Tim Kebijakan & Legal Helvetecha,\n\nSaya ingin menyampaikan aduan atau permintaan klarifikasi resmi terkait layanan / kebijakan Helvetecha.\n\nNama:\nNama Bisnis / Instansi:\nNomor WhatsApp:\nKategori Aduan (Privasi / Hak Cipta / Lisensi / Layanan):\nKronologi / Uraian:\n\nMohon tindak lanjutnya. Terima kasih.",
    officeLocation: "Indonesia · Remote-First & On-Site Enterprise",
  },
  hero: {
    headlineSetupPrefix: "Berhenti Mencari",
    headlineSetupHighlight: "Sistem yang Tepat.",
    headlineActionPrefix: "Mulailah",
    headlineActionHighlight: "Membuatnya.",
    subtitle:
      "Setiap bisnis punya cara kerja yang unik. Kami merancang sistem digital khusus yang mengikuti alur operasional Anda, bukan memaksa Anda menerima sesuatu yang setengah sempurna.",
    ctaLabel: "Lihat Produk",
    heroImage: "/images/hero_tailor_transparent.webp",
  },
  about: {
    eyebrow: "Tentang Kami · PT Helvetecha Digital Solusi",
    headlineSub: "Boutique Business Consultancy & Systems Engineering",
    headlineMain: "Menyederhanakan Kerumitan Sistem dengan",
    headlineAccent: "Presisi.",
    intro:
      "PT Helvetecha Digital Solusi adalah spesialis perancang ekosistem sistem digital terintegrasi, arsitektur software berkinerja tinggi, dan visual branding strategis untuk pertumbuhan eksponensial bisnis Anda.",
    philosophy:
      "Kami menyatukan kecanggihan rekayasa teknologi dan keindahan estetika digital untuk menghadirkan mahakarya fungsional yang siap mendominasi pasar global.",
    philosophyExtra:
      "Kami percaya perangkat lunak bisnis seharusnya mengikuti anatomi operasional perusahaan—bukan memaksa tim Anda berkompromi dengan sistem generik yang setengah sempurna.",
    vision:
      "Menjadi pionir utama penyedia infrastruktur digital berkualitas tinggi yang mengutamakan keamanan data, keandalan sistem, dan kecantikan pengalaman pengguna.",
  },
  products: DEFAULT_PRODUCTS,
  licenseTiers: DEFAULT_LICENSE_TIERS,
  workflowSteps: DEFAULT_WORKFLOW_STEPS,
  partners: DEFAULT_PARTNERS,
  documents: DEFAULT_DOCUMENTS,
  genesisArchive: DEFAULT_GENESIS_ARCHIVE,
  principles: DEFAULT_PRINCIPLES,
  legalDocs: {
    effectiveDate: "27 Desember 2026",
    termsDeclaration:
      "Situs web, merek dagang Helvetecha, serta seluruh lini produk perangkat lunak (Safron, Anise, Clove, Kardamom, dan Cinnamon) dimiliki, dikelola, dan dioperasikan secara resmi oleh PT Helvetecha Digital Solusi, suatu perseroan terbatas yang didirikan secara sah berdasarkan hukum Negara Kesatuan Republik Indonesia.",
    privacySummary:
      "PT Helvetecha Digital Solusi bertindak sebagai Pengendali Data Pribadi sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) dengan komitmen nol penjualan data kepada pihak ketiga.",
    slaUptime: "99,5% per bulan",
    slaP1Response: "< 2 Jam Kerja",
    slaP2Response: "< 8 Jam Kerja",
    slaP3Response: "1–3 Hari Kerja",
  },
  userProfile: {
    name: "Angga Pratama",
    role: "Founder & Principal Systems Architect",
    email: "angga@helvetecha.tech",
    phone: "081931315944",
    department: "Executive & Systems Architecture",
    bio: "Memimpin arah arsitektur produk, strategi konsultasi B2B, dan standar kualitas Born Perfected di PT Helvetecha Digital Solusi.",
    avatarUrl: "",
    twoFactorEnabled: false,
    emailAlerts: true,
  },
  teamMembers: [
    {
      id: "tm-1",
      name: "Angga Pratama",
      role: "Founder & Principal Architect",
      email: "angga@helvetecha.tech",
      access: "Owner",
      status: "Aktif",
      twoFactorEnabled: false,
      emailAlerts: true,
      emailVerified: true,
    },
    {
      id: "tm-2",
      name: "Tim Produk & RnD",
      role: "Product Line Engineering",
      email: "product@helvetecha.tech",
      access: "Product",
      status: "Aktif",
      twoFactorEnabled: false,
      emailAlerts: true,
      emailVerified: true,
    },
    {
      id: "tm-3",
      name: "Tim Legal & Partnership",
      role: "Compliance & Client Relations",
      email: "support@helvetecha.tech",
      access: "Market",
      status: "Aktif",
      twoFactorEnabled: false,
      emailAlerts: true,
      emailVerified: true,
    },
  ],
  activityLog: [
    {
      id: "act-1",
      timestamp: "27 Des 2026 · 05:30",
      actor: "Angga Pratama",
      module: "Pustaka & Karya",
      summary: "Memperbarui Perpustakaan Publikasi & Arsip Genesis",
    },
    {
      id: "act-2",
      timestamp: "27 Des 2026 · 05:15",
      actor: "Angga Pratama",
      module: "Kebijakan & Legal",
      summary: "Menerbitkan Deklarasi Badan Hukum, UU PDP & halaman SLA",
    },
    {
      id: "act-3",
      timestamp: "27 Des 2026 · 04:40",
      actor: "Angga Pratama",
      module: "Produk & Lisensi",
      summary: "Memasang 5 banner device mockup & 5 video 9:16 Product Line",
    },
  ],
};
