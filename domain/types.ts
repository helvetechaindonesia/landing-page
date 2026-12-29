export type SheetTab =
  | "produk"
  | "partnership"
  | "kebijakan"
  | "dokumentasi"
  | "about";

export type ProductTypeKind = "SaaS" | "Customize SaaS" | "Jual Lepas";

export type DocumentCategory = "publikasi" | "product-line" | "pembayaran";

export interface NavMenuItem {
  id: SheetTab;
  index: string;
  label: string;
}

export interface LicenseTier {
  id: string;
  index: string;
  licenseName: string;
  productType: string;
  tagline: string;
  description: string;
  icon: "layers" | "sliders" | "key" | "flask";
  highlights: string[];
}

export interface ProductPricingPlan {
  id: string;
  name: string;
  badge?: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaLabel: string;
}

export interface ProductLandingCMS {
  eyebrow: string;
  heroLead: string;
  heroHighlight: string;
  ctaPrimary: string;
  ctaSecondary: string;
  licenseId: "ordo" | "prime" | "apex";
  licenseTitle?: string;
  licenseNote: string;
  capabilitiesEyebrow: string;
  capabilitiesTitle: string;
  capabilities: {
    code: string;
    title: string;
    desc: string;
  }[];
  scenariosEyebrow: string;
  scenariosTitle: string;
  scenarios: {
    sector: string;
    title: string;
    outcome: string;
  }[];
  showPricingTable: boolean;
  pricingEyebrow: string;
  pricingTitle: string;
  pricingSubtitle: string;
  pricingPlans: ProductPricingPlan[];
  onboardingEyebrow: string;
  onboardingTitle: string;
  onboardingSteps: {
    step: string;
    title: string;
    desc: string;
  }[];
  closingHeadline: string;
  closingDescription: string;
  waTemplate: string;
  emailSubject: string;
  emailBody: string;
}

export interface DigitalProduct {
  id: string;
  index: string;
  badge: string;
  license: string;
  licenseScheme?: string;
  productType?: ProductTypeKind;
  title: string;
  subtitle: string;
  description: string;
  price: string;
  shortPrice: string;
  image: string;
  video: string;
  poster: string;
  icon: "zap" | "layers" | "database";
  features: string[];
  specs: { label: string; value: string }[];
  landingCms?: Partial<ProductLandingCMS>;
}

export interface WorkflowStep {
  step: string;
  title: string;
  headline: string;
  desc: string;
  detailPrimary: string;
  detailSecondary: string;
}

export interface PartnershipPrinciple {
  index: string;
  title: string;
  icon: "handshake" | "dollar" | "copyright" | "check";
  content: string;
  notes?: string[];
}

export interface EditorialDocument {
  id: string;
  category: DocumentCategory;
  categoryLabel: string;
  format: string;
  edition: string;
  title: string;
  summary: string;
  keyPoints: string[];
  fileUrl?: string;
}

export interface CaseStudy {
  index: string;
  badge: string;
  productLine: string;
  title: string;
  category: string;
  desc: string;
  image: string;
  fileUrl?: string;
}

export interface StrategicPartner {
  code: string;
  name: string;
  sector: string;
  logoUrl?: string;
}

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
  logoSvg?: string;
  logoColor?: string;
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

export type OfficeRole = "Owner" | "Product" | "Market" | "Finance";

export const OFFICE_ROLES: OfficeRole[] = [
  "Owner",
  "Product",
  "Market",
  "Finance",
];

export type VerificationPurpose =
  | "login_2fa"
  | "password_reset"
  | "user_email_verify";

export type OfficeEmailFolder = "inbox" | "sent" | "archived" | "trash";

export interface OfficeEmailMessage {
  id: string;
  folder: OfficeEmailFolder;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  subject: string;
  bodyText: string;
  bodyHtml: string;
  isRead: boolean;
  isStarred: boolean;
  source: string;
  messageId?: string | null;
  inReplyTo?: string | null;
  sentBy?: string | null;
  createdAt: string;
}

export interface EmailTransportStatus {
  outboundProvider: "resend" | "smtp" | "cloudflare" | "dev_outbox";
  outboundConfigured: boolean;
  fromAddress: string;
  inboundWebhookConfigured: boolean;
  domain: string;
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
  authUserId?: string | null;
  name: string;
  role: string;
  email: string;
  access: OfficeRole;
  status: "Aktif" | "Nonaktif" | "Undangan";
  phone?: string;
  department?: string;
  bio?: string;
  avatarUrl?: string;
  twoFactorEnabled?: boolean;
  emailAlerts?: boolean;
  emailVerified?: boolean;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  actor: string;
  module: string;
  summary: string;
}

export interface OfficeSessionInfo {
  authenticated: boolean;
  sessionReplaced?: boolean;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    access: OfficeRole;
    avatarUrl: string;
    phone: string;
    department: string;
    bio: string;
    twoFactorEnabled: boolean;
    emailAlerts: boolean;
    lastSignInAt: string | null;
  } | null;
  session: {
    expiresAt: string | null;
    rememberMe: boolean;
    maxAgeLabel: string;
    cookiePolicy: string;
    deviceLabel: string;
    loggedInAt: string | null;
  } | null;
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
