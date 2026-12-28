export const DB_TABLES = {
  SITE_SETTINGS: "site_settings",
  PRODUCTS: "products",
  LICENSE_TIERS: "license_tiers",
  WORKFLOW_STEPS: "workflow_steps",
  PARTNERS: "partners",
  DOCUMENTS: "documents",
  GENESIS_ARCHIVE: "genesis_archive",
  POLICY_PRINCIPLES: "policy_principles",
  TEAM_MEMBERS: "team_members",
  ACTIVITY_LOGS: "activity_logs",
  USER_SESSIONS: "user_sessions",
  VERIFICATION_CODES: "verification_codes",
  OFFICE_EMAILS: "office_emails",
} as const;

export const ALL_DB_TABLES = Object.values(DB_TABLES);

export const STORAGE_BUCKETS = {
  CMS_MEDIA: "cms-media",
} as const;

export const SITE_SETTINGS_SINGLETON_ID = "main";
