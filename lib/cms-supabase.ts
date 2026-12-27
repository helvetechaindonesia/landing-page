import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_CMS_DATA } from "@/lib/cms-defaults";
import type {
  AboutCMS,
  ActivityLogItem,
  BrandIdentityCMS,
  HeroCMS,
  LegalDocsCMS,
  OfficeUserProfile,
  SiteCMSData,
  TeamMember,
} from "@/lib/cms-types";
import type {
  CaseStudy,
  DigitalProduct,
  DocumentCategory,
  EditorialDocument,
  LicenseTier,
  PartnershipPrinciple,
  ProductTypeKind,
  StrategicPartner,
  WorkflowStep,
} from "@/lib/helvetecha-data";

export function getSupabaseServerClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function slugId(prefix: string, raw: string | undefined, idx: number): string {
  const clean = (raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean ? `${prefix}-${clean}` : `${prefix}-${idx + 1}`;
}

async function syncTableRows<T extends { id: string }>(
  supabase: SupabaseClient,
  table: string,
  rows: T[]
): Promise<void> {
  const { data: existing, error: fetchErr } = await supabase
    .from(table)
    .select("id");

  if (fetchErr) {
    throw new Error(`Gagal membaca tabel ${table}: ${fetchErr.message}`);
  }

  if (rows.length > 0) {
    const { error: upsertErr } = await supabase
      .from(table)
      .upsert(rows, { onConflict: "id" });

    if (upsertErr) {
      throw new Error(`Gagal menyimpan tabel ${table}: ${upsertErr.message}`);
    }
  }

  const keepIds = new Set(rows.map((r) => r.id));
  const staleIds = (existing || [])
    .map((r: { id: string }) => r.id)
    .filter((id) => !keepIds.has(id));

  if (staleIds.length > 0) {
    const { error: deleteErr } = await supabase
      .from(table)
      .delete()
      .in("id", staleIds);

    if (deleteErr) {
      throw new Error(`Gagal membersihkan tabel ${table}: ${deleteErr.message}`);
    }
  }
}

export async function readSiteCMSFromSupabase(
  client?: SupabaseClient | null,
  includeInternal = false
): Promise<SiteCMSData> {
  const supabase = client ?? getSupabaseServerClient();
  if (!supabase) return DEFAULT_CMS_DATA;

  const [
    settingsRes,
    productsRes,
    tiersRes,
    stepsRes,
    partnersRes,
    docsRes,
    genesisRes,
    principlesRes,
    teamRes,
    logsRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
    supabase.from("products").select("*").order("sort_order", { ascending: true }),
    supabase.from("license_tiers").select("*").order("sort_order", { ascending: true }),
    supabase.from("workflow_steps").select("*").order("sort_order", { ascending: true }),
    supabase.from("partners").select("*").order("sort_order", { ascending: true }),
    supabase.from("documents").select("*").order("sort_order", { ascending: true }),
    supabase.from("genesis_archive").select("*").order("sort_order", { ascending: true }),
    supabase.from("policy_principles").select("*").order("sort_order", { ascending: true }),
    supabase.from("team_members").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (settingsRes.error) {
    throw new Error(`Supabase site_settings error: ${settingsRes.error.message}`);
  }

  const settings = settingsRes.data;

  const products: DigitalProduct[] =
    productsRes.data && productsRes.data.length > 0
      ? productsRes.data.map((row) => ({
          id: row.id,
          index: row.code,
          badge: row.badge,
          license: row.license,
          licenseScheme: row.license_scheme || undefined,
          productType: (row.product_type as ProductTypeKind) || undefined,
          title: row.title,
          subtitle: row.subtitle,
          description: row.description,
          price: row.price,
          shortPrice: row.short_price,
          image: row.image_url,
          video: row.video_url,
          poster: row.poster_url || "",
          icon: (row.icon as DigitalProduct["icon"]) || "layers",
          features: Array.isArray(row.features) ? row.features : [],
          specs: Array.isArray(row.specs) ? row.specs : [],
          landingCms:
            row.landing_cms && typeof row.landing_cms === "object"
              ? row.landing_cms
              : undefined,
        }))
      : DEFAULT_CMS_DATA.products;

  const licenseTiers: LicenseTier[] =
    tiersRes.data && tiersRes.data.length > 0
      ? tiersRes.data.map((row) => ({
          id: row.id,
          index: row.code,
          licenseName: row.license_name,
          productType: row.product_type,
          tagline: row.tagline,
          description: row.description,
          icon: (row.icon as LicenseTier["icon"]) || "layers",
          highlights: Array.isArray(row.highlights) ? row.highlights : [],
        }))
      : DEFAULT_CMS_DATA.licenseTiers;

  const workflowSteps: WorkflowStep[] =
    stepsRes.data && stepsRes.data.length > 0
      ? stepsRes.data.map((row) => ({
          step: row.step,
          title: row.title,
          headline: row.headline,
          desc: row.description,
          detailPrimary: row.detail_primary,
          detailSecondary: row.detail_secondary,
        }))
      : DEFAULT_CMS_DATA.workflowSteps;

  const partners: StrategicPartner[] =
    partnersRes.data && partnersRes.data.length > 0
      ? partnersRes.data.map((row) => ({
          code: row.code,
          name: row.name,
          sector: row.sector,
        }))
      : DEFAULT_CMS_DATA.partners;

  const documents: EditorialDocument[] =
    docsRes.data && docsRes.data.length > 0
      ? docsRes.data.map((row) => ({
          id: row.id,
          category: (row.category as DocumentCategory) || "publikasi",
          categoryLabel: row.category_label,
          format: row.format,
          edition: row.edition,
          title: row.title,
          summary: row.summary,
          keyPoints: Array.isArray(row.key_points) ? row.key_points : [],
          fileUrl: row.file_url || "",
        }))
      : DEFAULT_CMS_DATA.documents;

  const genesisArchive: CaseStudy[] =
    genesisRes.data && genesisRes.data.length > 0
      ? genesisRes.data.map((row) => ({
          index: row.code,
          badge: row.badge,
          productLine: row.product_line,
          title: row.title,
          category: row.category,
          desc: row.description,
          image: row.image_url,
          fileUrl: row.file_url || "",
        }))
      : DEFAULT_CMS_DATA.genesisArchive;

  const principles: PartnershipPrinciple[] =
    principlesRes.data && principlesRes.data.length > 0
      ? principlesRes.data.map((row) => {
          const notes = Array.isArray(row.notes) ? row.notes : [];
          return {
            index: row.code,
            title: row.title,
            icon: (row.icon as PartnershipPrinciple["icon"]) || "handshake",
            content: row.content,
            ...(notes.length > 0 ? { notes } : {}),
          };
        })
      : DEFAULT_CMS_DATA.principles;

  const teamMembers: TeamMember[] =
    teamRes.data && teamRes.data.length > 0
      ? teamRes.data.map((row) => ({
          id: row.id,
          name: row.name,
          role: row.role,
          email: row.email,
          access: (row.access as TeamMember["access"]) || "Editor",
          status: (row.status as TeamMember["status"]) || "Aktif",
        }))
      : includeInternal
        ? DEFAULT_CMS_DATA.teamMembers
        : [];

  const activityLog: ActivityLogItem[] =
    logsRes.data && logsRes.data.length > 0
      ? logsRes.data.map((row) => ({
          id: row.id,
          timestamp: row.timestamp_label,
          actor: row.actor,
          module: row.module,
          summary: row.summary,
        }))
      : includeInternal
        ? DEFAULT_CMS_DATA.activityLog
        : [];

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

export async function writeSiteCMSToSupabase(
  patch: Partial<SiteCMSData>,
  reset = false,
  client?: SupabaseClient | null
): Promise<SiteCMSData> {
  const supabase = client ?? getSupabaseServerClient();
  if (!supabase) {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_SUPABASE_URL / KEY belum ditemukan di environment."
    );
  }

  const current = reset
    ? DEFAULT_CMS_DATA
    : await readSiteCMSFromSupabase(supabase, true);
  const nextBrand: BrandIdentityCMS = reset
    ? DEFAULT_CMS_DATA.brand
    : { ...current.brand, ...(patch.brand || {}) };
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
    const items = reset ? DEFAULT_CMS_DATA.products : patch.products || [];
    tasks.push(
      syncTableRows(
        supabase,
        "products",
        items.map((p, idx) => ({
          id: p.id || slugId("prod", p.title, idx),
          sort_order: idx + 1,
          code: p.index || `PL-${String(idx + 1).padStart(2, "0")}`,
          badge: p.badge || "Custom",
          license: p.license || "Prime",
          license_scheme: p.licenseScheme || "Prime",
          product_type: p.productType || "Customize SaaS",
          title: p.title,
          subtitle: p.subtitle,
          description: p.description,
          price: p.price,
          short_price: p.shortPrice || p.price,
          image_url: p.image || "",
          video_url: p.video || "",
          poster_url: p.poster || "",
          icon: p.icon || "layers",
          features: p.features || [],
          specs: p.specs || [],
          landing_cms: p.landingCms || {},
        }))
      )
    );
  }

  if (reset || patch.licenseTiers) {
    const items = reset
      ? DEFAULT_CMS_DATA.licenseTiers
      : patch.licenseTiers || [];
    tasks.push(
      syncTableRows(
        supabase,
        "license_tiers",
        items.map((t, idx) => ({
          id: t.id || slugId("tier", t.licenseName, idx),
          sort_order: idx + 1,
          code: t.index || String(idx + 1).padStart(2, "0"),
          license_name: t.licenseName,
          product_type: t.productType,
          tagline: t.tagline,
          description: t.description,
          icon: t.icon || "layers",
          highlights: t.highlights || [],
        }))
      )
    );
  }

  if (reset || patch.workflowSteps) {
    const items = reset
      ? DEFAULT_CMS_DATA.workflowSteps
      : patch.workflowSteps || [];
    tasks.push(
      syncTableRows(
        supabase,
        "workflow_steps",
        items.map((s, idx) => ({
          id: s.step || String(idx + 1).padStart(2, "0"),
          sort_order: idx + 1,
          step: s.step || String(idx + 1).padStart(2, "0"),
          title: s.title,
          headline: s.headline,
          description: s.desc,
          detail_primary: s.detailPrimary,
          detail_secondary: s.detailSecondary,
        }))
      )
    );
  }

  if (reset || patch.partners) {
    const items = reset ? DEFAULT_CMS_DATA.partners : patch.partners || [];
    tasks.push(
      syncTableRows(
        supabase,
        "partners",
        items.map((p, idx) => ({
          id: `partner-${String(idx + 1).padStart(2, "0")}`,
          sort_order: idx + 1,
          code: p.code || String(idx + 1).padStart(2, "0"),
          name: p.name,
          sector: p.sector,
        }))
      )
    );
  }

  if (reset || patch.documents) {
    const items = reset ? DEFAULT_CMS_DATA.documents : patch.documents || [];
    tasks.push(
      syncTableRows(
        supabase,
        "documents",
        items.map((d, idx) => ({
          id: d.id || slugId("doc", d.title, idx),
          sort_order: idx + 1,
          category: d.category || "publikasi",
          category_label: d.categoryLabel,
          format: d.format,
          edition: d.edition,
          title: d.title,
          summary: d.summary,
          key_points: d.keyPoints || [],
          file_url: d.fileUrl || "",
        }))
      )
    );
  }

  if (reset || patch.genesisArchive) {
    const items = reset
      ? DEFAULT_CMS_DATA.genesisArchive
      : patch.genesisArchive || [];
    tasks.push(
      syncTableRows(
        supabase,
        "genesis_archive",
        items.map((g, idx) => ({
          id: slugId("gs", g.index || String(idx + 1), idx),
          sort_order: idx + 1,
          code: g.index || `GS-${String(idx + 1).padStart(2, "0")}`,
          badge: g.badge,
          product_line: g.productLine,
          title: g.title,
          category: g.category,
          description: g.desc,
          image_url: g.image || "",
          file_url: g.fileUrl || "",
        }))
      )
    );
  }

  if (reset || patch.principles) {
    const items = reset ? DEFAULT_CMS_DATA.principles : patch.principles || [];
    tasks.push(
      syncTableRows(
        supabase,
        "policy_principles",
        items.map((p, idx) => ({
          id: `pr-${String(idx + 1).padStart(2, "0")}`,
          sort_order: idx + 1,
          code: p.index || String(idx + 1).padStart(2, "0"),
          title: p.title,
          icon: p.icon || "handshake",
          content: p.content,
          notes: p.notes || [],
        }))
      )
    );
  }

  if (reset || patch.teamMembers) {
    const items = reset
      ? DEFAULT_CMS_DATA.teamMembers
      : patch.teamMembers || [];
    tasks.push(
      syncTableRows(
        supabase,
        "team_members",
        items.map((m, idx) => ({
          id: m.id || slugId("tm", m.email || m.name, idx),
          sort_order: idx + 1,
          name: m.name,
          role: m.role,
          email: m.email,
          access: m.access,
          status: m.status,
        }))
      )
    );
  }

  if (reset || patch.activityLog) {
    const items = (
      reset ? DEFAULT_CMS_DATA.activityLog : patch.activityLog || []
    ).slice(0, 20);
    const nowMs = Date.now();
    tasks.push(
      syncTableRows(
        supabase,
        "activity_logs",
        items.map((log, idx) => ({
          id: log.id || `act-${nowMs}-${idx}`,
          timestamp_label: log.timestamp,
          actor: log.actor,
          module: log.module,
          summary: log.summary,
          created_at: new Date(nowMs - idx * 1000).toISOString(),
        }))
      )
    );
  }

  await Promise.all(tasks);

  // Always update site_settings last so Realtime listeners receive a single atomic wakeup
  const { error: settingsErr } = await supabase.from("site_settings").upsert(
    {
      id: "main",
      brand: nextBrand,
      hero: nextHero,
      about: nextAbout,
      legal_docs: nextLegalDocs,
      user_profile: nextUserProfile,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (settingsErr) {
    throw new Error(`Gagal menyimpan site_settings: ${settingsErr.message}`);
  }

  return readSiteCMSFromSupabase(supabase, true);
}
