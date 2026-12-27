import type {
  CaseStudy,
  DigitalProduct,
  EditorialDocument,
  LicenseTier,
  PartnershipPrinciple,
  StrategicPartner,
  WorkflowStep,
} from "@/lib/helvetecha-data";

export interface HeroCMS {
  headlineSetupPrefix: string;
  headlineSetupHighlight: string;
  headlineActionPrefix: string;
  headlineActionHighlight: string;
  subtitle: string;
  ctaLabel: string;
  heroImage: string;
}

export interface BrandIdentityCMS {
  wordmarkPrefix: string;
  wordmarkAccent: string;
  legalName: string;
  dnaTitle: string;
  slogan: string;
  waNumber: string;
  waConsultTemplate: string;
  waComplaintTemplate: string;
  emailAddress: string;
  emailConsultSubject: string;
  emailConsultBody: string;
  emailComplaintSubject: string;
  emailComplaintBody: string;
  officeLocation: string;
}

export interface AboutCMS {
  eyebrow: string;
  headlineSub: string;
  headlineMain: string;
  headlineAccent: string;
  intro: string;
  philosophy: string;
  philosophyExtra: string;
  vision: string;
}

export interface LegalDocsCMS {
  effectiveDate: string;
  termsDeclaration: string;
  privacySummary: string;
  slaUptime: string;
  slaP1Response: string;
  slaP2Response: string;
  slaP3Response: string;
}

export interface OfficeUserProfile {
  name: string;
  role: string;
  email: string;
  phone: string;
  department: string;
  bio: string;
  avatarUrl: string;
  twoFactorEnabled: boolean;
  emailAlerts: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  access: "Owner" | "Admin" | "Editor";
  status: "Aktif" | "Undangan";
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  actor: string;
  module: string;
  summary: string;
}

export interface SiteCMSData {
  updatedAt: string;
  brand: BrandIdentityCMS;
  hero: HeroCMS;
  about: AboutCMS;
  products: DigitalProduct[];
  licenseTiers: LicenseTier[];
  workflowSteps: WorkflowStep[];
  partners: StrategicPartner[];
  documents: EditorialDocument[];
  genesisArchive: CaseStudy[];
  principles: PartnershipPrinciple[];
  legalDocs: LegalDocsCMS;
  userProfile: OfficeUserProfile;
  teamMembers: TeamMember[];
  activityLog: ActivityLogItem[];
}

export function buildWaUrl(waNumber: string, text: string): string {
  const clean = waNumber.replace(/[^0-9]/g, "");
  const normalized = clean.startsWith("0") ? `62${clean.slice(1)}` : clean;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function buildGmailUrl(
  to: string,
  subject: string,
  body: string
): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    to
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
