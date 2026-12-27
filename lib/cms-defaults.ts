import {
  BRAND,
  CASE_STUDIES,
  COMPANY_PROFILE,
  DIGITAL_PRODUCTS,
  EDITORIAL_DOCUMENTS,
  LICENSE_TIERS,
  PARTNERSHIP_PRINCIPLES,
  STRATEGIC_PARTNERS,
  WORKFLOW_STEPS,
} from "@/lib/helvetecha-data";
import type { SiteCMSData } from "@/lib/cms-types";

export const DEFAULT_CMS_DATA: SiteCMSData = {
  updatedAt: "2026-12-27T05:30:00+07:00",
  brand: {
    wordmarkPrefix: BRAND.wordmarkPrefix,
    wordmarkAccent: BRAND.wordmarkAccent,
    legalName: BRAND.legalName,
    dnaTitle: "Born Perfected",
    slogan: BRAND.slogan,
    waNumber: "081931315944",
    waConsultTemplate:
      "Halo Tim Helvetecha,\n\nSaya ingin berkonsultasi mengenai perancangan sistem digital / produk Helvetecha untuk bisnis kami.\n\nNama:\nBisnis / Instansi:\nKebutuhan Singkat:\n\nTerima kasih.",
    waComplaintTemplate:
      "Halo Tim Kebijakan & Legal Helvetecha,\n\nSaya ingin menyampaikan aduan / klarifikasi terkait layanan atau kebijakan Helvetecha.\n\nNama:\nBisnis / Instansi:\nKategori Aduan (Privasi / Lisensi / Layanan):\nUraian Singkat:\n\nTerima kasih.",
    emailAddress: BRAND.emailAddress,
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
    subtitle: BRAND.subtitle,
    ctaLabel: "Lihat Produk",
    heroImage: "/images/hero_tailor_transparent.png",
  },
  about: {
    eyebrow: "Tentang Kami · PT Helvetecha Digital Solusi",
    headlineSub: "Boutique Business Consultancy & Systems Engineering",
    headlineMain: "Menyederhanakan Kerumitan Sistem dengan",
    headlineAccent: "Presisi.",
    intro: COMPANY_PROFILE.intro,
    philosophy: COMPANY_PROFILE.philosophy,
    philosophyExtra:
      "Kami percaya perangkat lunak bisnis seharusnya mengikuti anatomi operasional perusahaan—bukan memaksa tim Anda berkompromi dengan sistem generik yang setengah sempurna.",
    vision: COMPANY_PROFILE.vision,
  },
  products: DIGITAL_PRODUCTS,
  licenseTiers: LICENSE_TIERS,
  workflowSteps: WORKFLOW_STEPS,
  partners: STRATEGIC_PARTNERS,
  documents: EDITORIAL_DOCUMENTS,
  genesisArchive: CASE_STUDIES,
  principles: PARTNERSHIP_PRINCIPLES,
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
    email: "support@helvetecha.com",
    phone: "081931315944",
    department: "Executive & Systems Architecture",
    bio: "Memimpin arah arsitektur produk, strategi konsultasi B2B, dan standar kualitas Born Perfected di PT Helvetecha Digital Solusi.",
    avatarUrl: "",
    twoFactorEnabled: true,
    emailAlerts: true,
  },
  teamMembers: [
    {
      id: "tm-1",
      name: "Angga Pratama",
      role: "Founder & Principal Architect",
      email: "angga@helvetecha.com",
      access: "Owner",
      status: "Aktif",
    },
    {
      id: "tm-2",
      name: "Tim Produk & RnD",
      role: "Product Line Engineering",
      email: "product@helvetecha.com",
      access: "Admin",
      status: "Aktif",
    },
    {
      id: "tm-3",
      name: "Tim Legal & Partnership",
      role: "Compliance & Client Relations",
      email: "support@helvetecha.com",
      access: "Editor",
      status: "Aktif",
    },
  ],
  activityLog: [
    {
      id: "act-1",
      timestamp: "27 Des 2026 · 05:30",
      actor: "Angga Pratama",
      module: "Dokumentasi",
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
      module: "Produk & Video",
      summary: "Memasang 5 banner device mockup & 5 video 9:16 Product Line",
    },
  ],
};
