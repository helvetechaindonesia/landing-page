const DEFAULT_ROOT_DOMAIN = "helvetecha.tech";

/**
 * Infrastructure & brand subdomains that CMS product mutations must NEVER create or delete.
 */
export const RESERVED_SUBDOMAINS = new Set<string>([
  "www",
  "office",
  "api",
  "app",
  "sandbox-api",
  "undangan-musyda",
  "mail-gateway",
  "cf-bounce",
  "mail",
  "smtp",
  "imap",
  "pop",
  "ftp",
  "ns1",
  "ns2",
  "admin",
  "root",
  "auth",
  "static",
  "cdn",
  "assets",
]);

export function normalizeProductSubdomainSlug(raw: string): string | null {
  const slug = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug || slug.length > 63) return null;
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(slug)) return null;
  if (RESERVED_SUBDOMAINS.has(slug)) return null;

  return slug;
}

export function computeProductSubdomainDiff(
  previousProductIds: string[],
  nextProductIds: string[],
  rootDomain = process.env.VERCEL_ROOT_DOMAIN?.trim() || DEFAULT_ROOT_DOMAIN
): { added: string[]; removed: string[] } {
  const cleanRoot = rootDomain.trim().toLowerCase().replace(/^\.+|\.+$/g, "");

  const prevSet = new Set<string>();
  for (const id of previousProductIds) {
    const slug = normalizeProductSubdomainSlug(id);
    if (slug) prevSet.add(slug);
  }

  const nextSet = new Set<string>();
  for (const id of nextProductIds) {
    const slug = normalizeProductSubdomainSlug(id);
    if (slug) nextSet.add(slug);
  }

  const added: string[] = [];
  for (const slug of nextSet) {
    if (!prevSet.has(slug)) {
      added.push(`${slug}.${cleanRoot}`);
    }
  }

  const removed: string[] = [];
  for (const slug of prevSet) {
    if (!nextSet.has(slug)) {
      removed.push(`${slug}.${cleanRoot}`);
    }
  }

  return { added, removed };
}

export interface VercelDomainSyncResult {
  configured: boolean;
  added: string[];
  removed: string[];
  errors: string[];
}

export function isVercelDomainSyncConfigured(): boolean {
  return Boolean(
    process.env.VERCEL_API_TOKEN?.trim() &&
      process.env.VERCEL_PROJECT_ID?.trim()
  );
}

/**
 * Automatically registers newly added product subdomains and removes deleted product subdomains
 * in Vercel Project Domains so HTTP-01 SSL certificates provision automatically alongside
 * the Cloudflare `*.helvetecha.tech` wildcard CNAME.
 */
export async function syncProductSubdomainsWithVercel(
  previousProductIds: string[],
  nextProductIds: string[]
): Promise<VercelDomainSyncResult> {
  const { added, removed } = computeProductSubdomainDiff(
    previousProductIds,
    nextProductIds
  );

  if (added.length === 0 && removed.length === 0) {
    return {
      configured: isVercelDomainSyncConfigured(),
      added: [],
      removed: [],
      errors: [],
    };
  }

  const token = process.env.VERCEL_API_TOKEN?.trim();
  const projectId = process.env.VERCEL_PROJECT_ID?.trim();
  const teamId = process.env.VERCEL_TEAM_ID?.trim();

  if (!token || !projectId) {
    return {
      configured: false,
      added: [],
      removed: [],
      errors: [],
    };
  }

  const teamQuery = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const syncedAdded: string[] = [];
  const syncedRemoved: string[] = [];
  const errors: string[] = [];

  await Promise.all([
    ...added.map(async (domain) => {
      try {
        const res = await fetch(
          `https://api.vercel.com/v10/projects/${encodeURIComponent(projectId)}/domains${teamQuery}`,
          {
            method: "POST",
            headers,
            body: JSON.stringify({ name: domain }),
          }
        );

        if (res.ok || res.status === 409) {
          syncedAdded.push(domain);
          return;
        }

        const json = (await res.json().catch(() => ({}))) as {
          error?: { message?: string; code?: string };
        };
        if (json.error?.code === "domain_already_in_use") {
          syncedAdded.push(domain);
          return;
        }
        errors.push(
          `Gagal mendaftarkan ${domain}: ${json.error?.message || `HTTP ${res.status}`}`
        );
      } catch (err) {
        errors.push(
          `Gagal mendaftarkan ${domain}: ${err instanceof Error ? err.message : "Network error"}`
        );
      }
    }),
    ...removed.map(async (domain) => {
      try {
        const res = await fetch(
          `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}/domains/${encodeURIComponent(domain)}${teamQuery}`,
          {
            method: "DELETE",
            headers,
          }
        );

        if (res.ok || res.status === 404) {
          syncedRemoved.push(domain);
          return;
        }

        const json = (await res.json().catch(() => ({}))) as {
          error?: { message?: string };
        };
        errors.push(
          `Gagal menghapus ${domain}: ${json.error?.message || `HTTP ${res.status}`}`
        );
      } catch (err) {
        errors.push(
          `Gagal menghapus ${domain}: ${err instanceof Error ? err.message : "Network error"}`
        );
      }
    }),
  ]);

  if (errors.length > 0) {
    console.warn("[vercel-domain.service] Sync warnings:", errors);
  }

  return {
    configured: true,
    added: syncedAdded,
    removed: syncedRemoved,
    errors,
  };
}
