import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { ALL_DB_TABLES } from "@/database/tables";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import { OFFICE_ROLES } from "@/domain/types";
import {
  normalizeStandardSpecs,
  resolveProductLandingProfile,
} from "@/services/product.service";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

function collectSourceFiles(dir: string): string[] {
  const fullDir = path.join(projectRoot, dir);
  if (!fs.existsSync(fullDir)) return [];

  const results: string[] = [];
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    const full = path.join(fullDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(path.relative(projectRoot, full)));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

describe("pipeline-integrity & clean-architecture boundaries", () => {
  it("verifies all 13 domain tables exist in generated supabase_types.ts", () => {
    const schemaFile = fs.readFileSync(
      path.join(projectRoot, "supabase_types.ts"),
      "utf8"
    );
    assert.equal(ALL_DB_TABLES.length, 13);
    for (const table of ALL_DB_TABLES) {
      assert.ok(
        schemaFile.includes(`${table}: {`),
        `Missing table definition in supabase_types.ts: ${table}`
      );
    }
  });

  it("verifies all required REST API endpoints are present", () => {
    const expectedRoutes = [
      "app/api/health/route.ts",
      "app/api/cms/route.ts",
      "app/api/cms/upload/route.ts",
      "app/api/products/route.ts",
      "app/api/products/[slug]/route.ts",
      "app/api/documents/download/route.ts",
      "app/api/auth/login/route.ts",
      "app/api/auth/verify-2fa/route.ts",
      "app/api/auth/forgot-password/route.ts",
      "app/api/auth/reset-password/route.ts",
      "app/api/auth/logout/route.ts",
      "app/api/auth/session/route.ts",
      "app/api/auth/change-password/route.ts",
      "app/api/profile/route.ts",
      "app/api/users/route.ts",
      "app/api/users/[id]/route.ts",
      "app/api/users/verify-email/route.ts",
      "app/api/emails/route.ts",
      "app/api/emails/[id]/route.ts",
      "app/api/emails/send/route.ts",
      "app/api/emails/inbound/route.ts",
    ];
    for (const relPath of expectedRoutes) {
      assert.ok(
        fs.existsSync(path.join(projectRoot, relPath)),
        `Missing API route: ${relPath}`
      );
    }
  });

  it("verifies official Office roles match Owner, Product, Market, Finance", () => {
    assert.deepEqual(OFFICE_ROLES, ["Owner", "Product", "Market", "Finance"]);
  });

  it("verifies every default product resolves complete landing data and 3 specs", () => {
    assert.ok(DEFAULT_CMS_DATA.products.length >= 5);
    for (const product of DEFAULT_CMS_DATA.products) {
      const profile = resolveProductLandingProfile(
        product,
        DEFAULT_CMS_DATA.brand.legalName
      );
      const specs = normalizeStandardSpecs(product);
      assert.equal(specs.length, 3);
      assert.ok(profile.heroLead.length > 0);
      assert.ok(profile.capabilities.length > 0);
      assert.ok(profile.scenarios.length > 0);
      assert.ok(profile.waTemplate.length > 0);
      assert.ok(profile.emailSubject.length > 0);
    }
  });

  it("enforces Clean Architecture layer isolation (no illegal cross-layer or legacy imports)", () => {
    const domainFiles = collectSourceFiles("domain");
    for (const file of domainFiles) {
      const content = fs.readFileSync(file, "utf8");
      assert.doesNotMatch(
        content,
        /@\/(database|repositories|services|state|features|app)\//,
        `Domain layer violation in ${path.relative(projectRoot, file)}`
      );
    }

    const featureFiles = collectSourceFiles("features");
    for (const file of featureFiles) {
      const content = fs.readFileSync(file, "utf8");
      assert.doesNotMatch(
        content,
        /@\/(repositories|database\/server|database\/admin)/,
        `Feature UI must not import repositories or server DB clients directly: ${path.relative(projectRoot, file)}`
      );
    }

    const allFiles = [
      ...collectSourceFiles("app"),
      ...domainFiles,
      ...collectSourceFiles("database"),
      ...collectSourceFiles("repositories"),
      ...collectSourceFiles("services"),
      ...collectSourceFiles("state"),
      ...featureFiles,
    ];
    for (const file of allFiles) {
      const content = fs.readFileSync(file, "utf8");
      assert.doesNotMatch(
        content,
        /@\/(components|hooks|lib)\//,
        `Stale legacy import found in ${path.relative(projectRoot, file)}`
      );
    }
  });

  it("confirms all legal, navbar, policy, and login views are live-pipelined to CMS state", () => {
    const pipelinedViews = [
      "features/legal/components/PrivacyPolicyView.tsx",
      "features/legal/components/TermsOfServiceView.tsx",
      "features/legal/components/SlaPolicyView.tsx",
      "features/legal/components/PublicNavbar.tsx",
      "features/legal/components/PublicPageShell.tsx",
      "features/landing/components/PolicySheet.tsx",
      "features/office/auth/OfficeLoginView.tsx",
    ];
    for (const relPath of pipelinedViews) {
      const content = fs.readFileSync(path.join(projectRoot, relPath), "utf8");
      assert.ok(
        content.includes("useSiteCMS"),
        `Expected live CMS state hook in ${relPath}`
      );
    }
  });
});
