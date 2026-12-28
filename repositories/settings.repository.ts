import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES, SITE_SETTINGS_SINGLETON_ID } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type {
  AboutCMS,
  BrandIdentityCMS,
  HeroCMS,
  LegalDocsCMS,
  OfficeUserProfile,
} from "@/domain/types";

export interface SiteSettingsBundle {
  updatedAt: string;
  brand: BrandIdentityCMS;
  hero: HeroCMS;
  about: AboutCMS;
  legalDocs: LegalDocsCMS;
  userProfile: OfficeUserProfile;
}

export async function getSiteSettings(
  supabase: SupabaseClient
): Promise<SiteSettingsBundle> {
  const { data: settings, error } = await supabase
    .from(DB_TABLES.SITE_SETTINGS)
    .select("*")
    .eq("id", SITE_SETTINGS_SINGLETON_ID)
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase site_settings error: ${error.message}`);
  }

  return {
    updatedAt: settings?.updated_at || DEFAULT_CMS_DATA.updatedAt,
    brand: {
      ...DEFAULT_CMS_DATA.brand,
      ...((settings?.brand as Partial<BrandIdentityCMS>) || {}),
    },
    hero: {
      ...DEFAULT_CMS_DATA.hero,
      ...((settings?.hero as Partial<HeroCMS>) || {}),
    },
    about: {
      ...DEFAULT_CMS_DATA.about,
      ...((settings?.about as Partial<AboutCMS>) || {}),
    },
    legalDocs: {
      ...DEFAULT_CMS_DATA.legalDocs,
      ...((settings?.legal_docs as Partial<LegalDocsCMS>) || {}),
    },
    userProfile: {
      ...DEFAULT_CMS_DATA.userProfile,
      ...((settings?.user_profile as Partial<OfficeUserProfile>) || {}),
    },
  };
}

export async function upsertSiteSettings(
  supabase: SupabaseClient,
  payload: Omit<SiteSettingsBundle, "updatedAt">
): Promise<void> {
  const { error } = await supabase.from(DB_TABLES.SITE_SETTINGS).upsert(
    {
      id: SITE_SETTINGS_SINGLETON_ID,
      brand: payload.brand,
      hero: payload.hero,
      about: payload.about,
      legal_docs: payload.legalDocs,
      user_profile: payload.userProfile,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Gagal menyimpan site_settings: ${error.message}`);
  }
}
