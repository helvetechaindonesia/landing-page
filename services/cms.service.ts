import type { SupabaseClient } from "@supabase/supabase-js";
import { createStatelessServerClient } from "@/database/stateless";
import { ALL_DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type {
  AboutCMS,
  BrandIdentityCMS,
  DigitalProduct,
  HeroCMS,
  LegalDocsCMS,
  OfficeUserProfile,
  SiteCMSData,
} from "@/domain/types";
import {
  listDocuments,
  listGenesisArchive,
  syncDocuments,
  syncGenesisArchive,
} from "@/repositories/documents.repository";
import { deleteCmsMediaUrls } from "@/repositories/media.repository";
import {
  listPartners,
  listWorkflowSteps,
  syncPartners,
  syncWorkflowSteps,
} from "@/repositories/partnership.repository";
import {
  listPolicyPrinciples,
  syncPolicyPrinciples,
} from "@/repositories/policy.repository";
import {
  getProductById,
  listLicenseTiers,
  listProducts,
  syncLicenseTiers,
  syncProducts,
} from "@/repositories/products.repository";
import {
  getSiteSettings,
  upsertSiteSettings,
} from "@/repositories/settings.repository";
import { countTableRows } from "@/repositories/sync-helpers";
import {
  listActivityLogs,
  listTeamMembers,
  syncActivityLogs,
  syncTeamMembers,
} from "@/repositories/team.repository";
import {
  normalizeLogoHexColor,
  validateAndProcessBrandSvg,
} from "./brand-logo.service";
import { syncProductSubdomainsWithVercel } from "./vercel-domain.service";

export async function readSiteCMS(
  client?: SupabaseClient | null,
  includeInternal = false
): Promise<SiteCMSData> {
  const supabase = client ?? createStatelessServerClient();
  if (!supabase) return DEFAULT_CMS_DATA;

  const [
    settings,
    products,
    licenseTiers,
    workflowSteps,
    partners,
    documents,
    genesisArchive,
    principles,
    teamMembers,
    activityLog,
  ] = await Promise.all([
    getSiteSettings(supabase),
    listProducts(supabase),
    listLicenseTiers(supabase),
    listWorkflowSteps(supabase),
    listPartners(supabase),
    listDocuments(supabase),
    listGenesisArchive(supabase),
    listPolicyPrinciples(supabase),
    listTeamMembers(supabase, includeInternal),
    listActivityLogs(supabase, includeInternal),
  ]);

  return {
    updatedAt: settings.updatedAt,
    brand: settings.brand,
    hero: settings.hero,
    about: settings.about,
    legalDocs: settings.legalDocs,
    userProfile: settings.userProfile,
    products,
    licenseTiers,
    workflowSteps,
    partners,
    documents,
    genesisArchive,
    principles,
    teamMembers,
    activityLog,
  };
}

function collectReferencedMediaUrls(data: SiteCMSData): Set<string> {
  const urls = new Set<string>();
  const add = (u?: string | null) => {
    if (u && u.trim()) urls.add(u.trim());
  };

  add(data.hero?.heroImage);
  add(data.userProfile?.avatarUrl);
  for (const p of data.products || []) {
    add(p.image);
    add(p.video);
    add(p.poster);
  }
  for (const partner of data.partners || []) {
    add(partner.logoUrl);
  }
  for (const doc of data.documents || []) {
    add(doc.fileUrl);
  }
  for (const g of data.genesisArchive || []) {
    add(g.image);
    add(g.fileUrl);
  }
  for (const m of data.teamMembers || []) {
    add(m.avatarUrl);
  }

  return urls;
}

export async function writeSiteCMS(
  patch: Partial<SiteCMSData>,
  reset = false,
  client?: SupabaseClient | null
): Promise<SiteCMSData> {
  const supabase = client ?? createStatelessServerClient();
  if (!supabase) {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_SUPABASE_URL / KEY belum ditemukan di environment."
    );
  }

  const current = reset ? DEFAULT_CMS_DATA : await readSiteCMS(supabase, true);
  const previousProductIds = reset
    ? (await listProducts(supabase)).map((p) => p.id)
    : current.products.map((p) => p.id);
  const nextProductsForSync =
    reset || patch.products
      ? reset
        ? DEFAULT_CMS_DATA.products
        : patch.products || []
      : null;

  const rawNextBrand: BrandIdentityCMS = reset
    ? DEFAULT_CMS_DATA.brand
    : { ...current.brand, ...(patch.brand || {}) };

  let sanitizedLogoSvg = rawNextBrand.logoSvg || "";
  if (sanitizedLogoSvg.trim()) {
    const processed = validateAndProcessBrandSvg(sanitizedLogoSvg);
    if (!processed.ok) {
      throw new Error(processed.error || "Logo SVG tidak valid.");
    }
    sanitizedLogoSvg = processed.svg || "";
  }

  const previousMediaUrls = reset
    ? new Set<string>()
    : collectReferencedMediaUrls(current);

  const nextBrand: BrandIdentityCMS = {
    ...rawNextBrand,
    logoSvg: sanitizedLogoSvg,
    logoColor: normalizeLogoHexColor(rawNextBrand.logoColor),
  };
  const nextHero: HeroCMS = reset
    ? DEFAULT_CMS_DATA.hero
    : { ...current.hero, ...(patch.hero || {}) };
  const nextAbout: AboutCMS = reset
    ? DEFAULT_CMS_DATA.about
    : { ...current.about, ...(patch.about || {}) };
  const nextLegalDocs: LegalDocsCMS = reset
    ? DEFAULT_CMS_DATA.legalDocs
    : { ...current.legalDocs, ...(patch.legalDocs || {}) };
  const nextUserProfile: OfficeUserProfile = reset
    ? DEFAULT_CMS_DATA.userProfile
    : { ...current.userProfile, ...(patch.userProfile || {}) };

  const tasks: Promise<void>[] = [];

  if (reset || patch.products) {
    tasks.push(
      syncProducts(
        supabase,
        reset ? DEFAULT_CMS_DATA.products : patch.products || []
      )
    );
  }
  if (reset || patch.licenseTiers) {
    tasks.push(
      syncLicenseTiers(
        supabase,
        reset ? DEFAULT_CMS_DATA.licenseTiers : patch.licenseTiers || []
      )
    );
  }
  if (reset || patch.workflowSteps) {
    tasks.push(
      syncWorkflowSteps(
        supabase,
        reset ? DEFAULT_CMS_DATA.workflowSteps : patch.workflowSteps || []
      )
    );
  }
  if (reset || patch.partners) {
    tasks.push(
      syncPartners(
        supabase,
        reset ? DEFAULT_CMS_DATA.partners : patch.partners || []
      )
    );
  }
  if (reset || patch.documents) {
    tasks.push(
      syncDocuments(
        supabase,
        reset ? DEFAULT_CMS_DATA.documents : patch.documents || []
      )
    );
  }
  if (reset || patch.genesisArchive) {
    tasks.push(
      syncGenesisArchive(
        supabase,
        reset ? DEFAULT_CMS_DATA.genesisArchive : patch.genesisArchive || []
      )
    );
  }
  if (reset || patch.principles) {
    tasks.push(
      syncPolicyPrinciples(
        supabase,
        reset ? DEFAULT_CMS_DATA.principles : patch.principles || []
      )
    );
  }
  if (reset || patch.teamMembers) {
    tasks.push(
      syncTeamMembers(
        supabase,
        reset ? DEFAULT_CMS_DATA.teamMembers : patch.teamMembers || []
      )
    );
  }
  if (reset || patch.activityLog) {
    tasks.push(
      syncActivityLogs(
        supabase,
        reset ? DEFAULT_CMS_DATA.activityLog : patch.activityLog || []
      )
    );
  }

  await Promise.all(tasks);

  // Sync added/removed product subdomains with Vercel Domains for automatic HTTPS SSL
  if (nextProductsForSync) {
    await syncProductSubdomainsWithVercel(
      previousProductIds,
      nextProductsForSync.map((p) => p.id)
    );
  }

  // Upsert site_settings last so Realtime subscribers get a single atomic wakeup
  await upsertSiteSettings(supabase, {
    brand: nextBrand,
    hero: nextHero,
    about: nextAbout,
    legalDocs: nextLegalDocs,
    userProfile: nextUserProfile,
  });

  const updated = await readSiteCMS(supabase, true);

  // Automatic orphan cleanup: remove replaced/deleted Supabase Storage assets
  if (!reset && previousMediaUrls.size > 0) {
    const nextMediaUrls = collectReferencedMediaUrls(updated);
    const orphaned = Array.from(previousMediaUrls).filter(
      (url) => !nextMediaUrls.has(url)
    );
    if (orphaned.length > 0) {
      await deleteCmsMediaUrls(supabase, orphaned);
    }
  }

  return updated;
}

export async function listCatalogProducts(
  client?: SupabaseClient | null
): Promise<DigitalProduct[]> {
  const supabase = client ?? createStatelessServerClient();
  if (!supabase) return DEFAULT_CMS_DATA.products;
  return listProducts(supabase);
}

export async function getCatalogProductBySlug(
  slug: string,
  client?: SupabaseClient | null
): Promise<DigitalProduct | null> {
  const supabase = client ?? createStatelessServerClient();
  if (!supabase) {
    return (
      DEFAULT_CMS_DATA.products.find(
        (p) => p.id.toLowerCase() === slug.trim().toLowerCase()
      ) ?? null
    );
  }
  return getProductById(supabase, slug);
}

export interface DatabaseHealthReport {
  ok: boolean;
  configured: boolean;
  checkedAt: string;
  tables: Record<string, { count: number | null; ok: boolean; error: string | null }>;
}

export async function checkDatabaseHealth(
  client?: SupabaseClient | null
): Promise<DatabaseHealthReport> {
  const supabase = client ?? createStatelessServerClient();
  const checkedAt = new Date().toISOString();

  if (!supabase) {
    return {
      ok: false,
      configured: false,
      checkedAt,
      tables: {},
    };
  }

  const entries = await Promise.all(
    ALL_DB_TABLES.map(async (table) => {
      const res = await countTableRows(supabase, table);
      return [table, { count: res.count, ok: res.error === null, error: res.error }] as const;
    })
  );

  const tables = Object.fromEntries(entries);
  const ok = entries.every(([, status]) => status.ok);

  return {
    ok,
    configured: true,
    checkedAt,
    tables,
  };
}
