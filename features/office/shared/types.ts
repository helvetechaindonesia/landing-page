import {
  BookOpen,
  Building2,
  Globe,
  Handshake,
  Home as HomeIcon,
  Layers,
  LayoutDashboard,
  Mail,
  ShieldCheck,
  UserCircle2,
  Users,
} from "lucide-react";
import type { SiteCMSData } from "@/domain/types";

export type OfficeTab =
  | "overview"
  | "email"
  | "hero"
  | "product-landing"
  | "products"
  | "partnership"
  | "documentation"
  | "policy"
  | "about"
  | "profile"
  | "team";

export type OfficeNavGroup =
  | "ikhtisar"
  | "komunikasi"
  | "halaman"
  | "katalog"
  | "akses";

export interface OfficeSidebarItem {
  id: OfficeTab;
  label: string;
  mobileLabel?: string;
  group: OfficeNavGroup;
  icon: typeof LayoutDashboard;
  mobileVisible: boolean;
}

export const OFFICE_SIDEBAR_GROUPS: { key: OfficeNavGroup; title: string }[] = [
  { key: "ikhtisar", title: "Ikhtisar" },
  { key: "komunikasi", title: "Komunikasi" },
  { key: "halaman", title: "Halaman Situs" },
  { key: "katalog", title: "Katalog & Pustaka" },
  { key: "akses", title: "Akses & Keamanan" },
];

export const OFFICE_SIDEBAR_ITEMS: OfficeSidebarItem[] = [
  {
    id: "overview",
    label: "Ringkasan",
    mobileLabel: "Ringkasan",
    group: "ikhtisar",
    icon: LayoutDashboard,
    mobileVisible: true,
  },
  {
    id: "email",
    label: "Email",
    mobileLabel: "Email",
    group: "komunikasi",
    icon: Mail,
    mobileVisible: true,
  },
  {
    id: "hero",
    label: "Beranda (Hero)",
    group: "halaman",
    icon: HomeIcon,
    mobileVisible: false,
  },
  {
    id: "product-landing",
    label: "Halaman Produk",
    group: "halaman",
    icon: Globe,
    mobileVisible: false,
  },
  {
    id: "about",
    label: "Tentang Kami & Brand",
    group: "halaman",
    icon: Building2,
    mobileVisible: false,
  },
  {
    id: "policy",
    label: "Kebijakan & Legal",
    group: "halaman",
    icon: ShieldCheck,
    mobileVisible: false,
  },
  {
    id: "products",
    label: "Produk & Lisensi",
    mobileLabel: "Produk",
    group: "katalog",
    icon: Layers,
    mobileVisible: true,
  },
  {
    id: "partnership",
    label: "Kemitraan & Mitra",
    group: "katalog",
    icon: Handshake,
    mobileVisible: false,
  },
  {
    id: "documentation",
    label: "Pustaka & Karya",
    group: "katalog",
    icon: BookOpen,
    mobileVisible: false,
  },
  {
    id: "team",
    label: "Manajemen Tim",
    mobileLabel: "Tim",
    group: "akses",
    icon: Users,
    mobileVisible: true,
  },
  {
    id: "profile",
    label: "Profil & Keamanan",
    mobileLabel: "Profil",
    group: "akses",
    icon: UserCircle2,
    mobileVisible: true,
  },
];

export const OFFICE_MOBILE_ITEMS = OFFICE_SIDEBAR_ITEMS.filter(
  (item) => item.mobileVisible
);

export const OFFICE_DESKTOP_ONLY_TABS = new Set<OfficeTab>(
  OFFICE_SIDEBAR_ITEMS.filter((item) => !item.mobileVisible).map((i) => i.id)
);

export interface OfficeModuleProps {
  cms: SiteCMSData;
  saving: boolean;
  onSave: (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => void;
}
