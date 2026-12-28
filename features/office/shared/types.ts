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
  group: OfficeNavGroup;
  icon: typeof LayoutDashboard;
}

export const OFFICE_SIDEBAR_GROUPS: { key: OfficeNavGroup; title: string }[] = [
  { key: "ikhtisar", title: "Ikhtisar" },
  { key: "komunikasi", title: "Komunikasi" },
  { key: "halaman", title: "Halaman Situs" },
  { key: "katalog", title: "Katalog & Pustaka" },
  { key: "akses", title: "Akses & Keamanan" },
];

export const OFFICE_SIDEBAR_ITEMS: OfficeSidebarItem[] = [
  { id: "overview", label: "Ringkasan", group: "ikhtisar", icon: LayoutDashboard },
  { id: "email", label: "Email", group: "komunikasi", icon: Mail },
  { id: "hero", label: "Beranda (Hero)", group: "halaman", icon: HomeIcon },
  { id: "product-landing", label: "Halaman Produk", group: "halaman", icon: Globe },
  { id: "about", label: "Tentang Kami & Brand", group: "halaman", icon: Building2 },
  { id: "policy", label: "Kebijakan & Legal", group: "halaman", icon: ShieldCheck },
  { id: "products", label: "Produk & Lisensi", group: "katalog", icon: Layers },
  { id: "partnership", label: "Kemitraan & Mitra", group: "katalog", icon: Handshake },
  { id: "documentation", label: "Pustaka & Karya", group: "katalog", icon: BookOpen },
  { id: "profile", label: "Profil & Keamanan", group: "akses", icon: UserCircle2 },
  { id: "team", label: "Manajemen Tim", group: "akses", icon: Users },
];

export interface OfficeModuleProps {
  cms: SiteCMSData;
  saving: boolean;
  onSave: (
    patch: Partial<SiteCMSData>,
    log: { module: string; summary: string }
  ) => void;
}
