import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import {
  SITE_BASE_URL,
  buildBreadcrumbJsonLd,
  buildHomeProductCatalogJsonLd,
  buildOrganizationJsonLd,
  buildPageAlternates,
  buildProductCanonicalUrl,
  buildProductSubdomainJsonLd,
  buildRootMetadata,
  buildWebsiteJsonLd,
} from "@/services/seo.service";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

describe("national SEO 100/100 standards suite", () => {
  it("generates complete Indonesian root metadata with metadataBase, canonical, hreflang id-ID, OG, and Twitter card", () => {
    const meta = buildRootMetadata(DEFAULT_CMS_DATA);
    assert.equal(meta.metadataBase?.toString(), `${SITE_BASE_URL}/`);
    assert.ok(meta.description && meta.description.length >= 70);
    assert.equal(meta.alternates?.canonical, SITE_BASE_URL);
    assert.equal(
      (meta.alternates?.languages as Record<string, string>)?.["id-ID"],
      SITE_BASE_URL
    );
    assert.equal(meta.openGraph?.locale, "id_ID");
    assert.equal(
      (meta.twitter as { card?: string })?.card,
      "summary_large_image"
    );
    assert.ok(Array.isArray(meta.keywords) && meta.keywords.length >= 10);
  });

  it("generates valid Schema.org JSON-LD for Organization, WebSite, Product Catalog, Subdomain SoftwareApplication & Breadcrumbs", () => {
    const org = buildOrganizationJsonLd(DEFAULT_CMS_DATA);
    assert.equal(org["@type"], "Organization");
    assert.equal(org.legalName, "PT Helvetecha Digital Solusi");
    assert.equal(org.address.addressCountry, "ID");
    assert.ok(org.telephone.startsWith("+62"));

    const web = buildWebsiteJsonLd(DEFAULT_CMS_DATA);
    assert.equal(web["@type"], "WebSite");
    assert.equal(web.inLanguage, "id-ID");

    const list = buildHomeProductCatalogJsonLd(DEFAULT_CMS_DATA);
    assert.equal(list["@type"], "ItemList");
    assert.equal(list.numberOfItems, DEFAULT_CMS_DATA.products.length);

    const safron = DEFAULT_CMS_DATA.products[0];
    const subGraph = buildProductSubdomainJsonLd(safron, DEFAULT_CMS_DATA);
    assert.equal(subGraph.length, 2);
    assert.equal(subGraph[0]["@type"], "SoftwareApplication");
    assert.equal(subGraph[1]["@type"], "BreadcrumbList");
    assert.equal(buildProductCanonicalUrl("safron"), "https://safron.helvetecha.tech");

    const alt = buildPageAlternates("https://helvetecha.tech/about");
    assert.equal(alt?.canonical, "https://helvetecha.tech/about");
    const crumbs = buildBreadcrumbJsonLd([
      { name: "Beranda", url: SITE_BASE_URL },
      { name: "Tentang Kami", url: `${SITE_BASE_URL}/about` },
    ]);
    assert.equal(crumbs.itemListElement.length, 2);
  });

  it("verifies all mandatory Next.js SEO metadata routes exist (robots, sitemap, manifest, opengraph-image, icon, apple-icon)", () => {
    const requiredSeoFiles = [
      "app/robots.ts",
      "app/sitemap.ts",
      "app/manifest.ts",
      "app/opengraph-image.tsx",
      "app/icon.tsx",
      "app/apple-icon.tsx",
    ];
    for (const rel of requiredSeoFiles) {
      assert.ok(
        fs.existsSync(path.join(projectRoot, rel)),
        `Missing required SEO file: ${rel}`
      );
    }
  });

  it("enforces strict noindex on Office routes and whitelists SEO endpoints in proxy.ts", () => {
    const officePage = fs.readFileSync(path.join(projectRoot, "app/office/page.tsx"), "utf8");
    const officeLogin = fs.readFileSync(path.join(projectRoot, "app/office/login/page.tsx"), "utf8");
    const proxyCode = fs.readFileSync(path.join(projectRoot, "proxy.ts"), "utf8");

    assert.ok(officePage.includes("index: false"), "Office page must declare noindex");
    assert.ok(officeLogin.includes("index: false"), "Office login must declare noindex");
    assert.ok(proxyCode.includes("X-Robots-Tag"), "proxy.ts must emit X-Robots-Tag noindex for /office");
    assert.ok(proxyCode.includes("/robots.txt"), "proxy.ts must whitelist /robots.txt");
    assert.ok(proxyCode.includes("/sitemap.xml"), "proxy.ts must whitelist /sitemap.xml");
    assert.ok(proxyCode.includes("/opengraph-image"), "proxy.ts must whitelist /opengraph-image");
  });

  it("confirms all public pages export dedicated metadata and beranda provides crawlable links", () => {
    for (const rel of [
      "app/layout.tsx",
      "app/about/page.tsx",
      "app/privacy/page.tsx",
      "app/terms/page.tsx",
      "app/sla/page.tsx",
      "app/p/[slug]/page.tsx",
    ]) {
      const code = fs.readFileSync(path.join(projectRoot, rel), "utf8");
      assert.ok(
        code.includes("generateMetadata"),
        `Expected generateMetadata in ${rel}`
      );
      assert.ok(
        code.includes("application/ld+json"),
        `Expected JSON-LD structured data in ${rel}`
      );
    }

    const homeCode = fs.readFileSync(path.join(projectRoot, "app/page.tsx"), "utf8");
    assert.ok(
      homeCode.includes('aria-label="Peta Situs dan Lini Produk Helvetecha"'),
      "Home page must expose semantic sr-only crawlable navigation landmark"
    );
  });
});
