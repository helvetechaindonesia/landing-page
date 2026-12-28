import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_PRODUCTS } from "@/domain/defaults";
import {
  buildMainSiteUrlFromHost,
  buildProductSubdomainUrlFromHost,
  normalizeStandardSpecs,
  resolveLicenseScheme,
  resolveProductLandingProfile,
  resolveProductType,
  shouldShowPricingTable,
} from "@/services/product.service";

describe("product.service", () => {
  const safron = DEFAULT_PRODUCTS.find((p) => p.id === "safron")!;
  const anise = DEFAULT_PRODUCTS.find((p) => p.id === "anise")!;

  it("resolves product type and license scheme accurately", () => {
    assert.equal(resolveProductType(safron), "Customize SaaS");
    assert.equal(resolveLicenseScheme(safron), "Prime");
    assert.equal(resolveProductType(anise), "SaaS");
    assert.equal(resolveLicenseScheme(anise), "Ordo");
  });

  it("enforces pricing table progressive disclosure rules", () => {
    // SaaS is always enabled
    assert.equal(shouldShowPricingTable(anise, { showPricingTable: false }), true);
    // Customize SaaS is always hidden
    assert.equal(shouldShowPricingTable(safron, { showPricingTable: true }), false);
    // Jual Lepas follows toggle flag
    const apexProduct = { ...safron, id: "custom-apex", productType: "Jual Lepas" as const };
    assert.equal(shouldShowPricingTable(apexProduct, { showPricingTable: false }), false);
    assert.equal(shouldShowPricingTable(apexProduct, { showPricingTable: true }), true);
  });

  it("normalizes exactly 3 standard specs in fixed order", () => {
    const specs = normalizeStandardSpecs(safron);
    assert.deepEqual(
      specs.map((s) => s.label),
      ["Lisensi", "Jenis Produk", "Sektor"]
    );
    assert.equal(specs[0].value, "Prime");
    assert.equal(specs[1].value, "Customize SaaS");
    assert.equal(specs[2].value, "Lintas Industri");
  });

  it("resolves preset and override landing profiles cleanly", () => {
    const customSafron = {
      ...safron,
      landingCms: {
        licenseTitle: "Sistem Kustom Terkelola",
        showPricingTable: true, // Should be overridden to false for Customize SaaS
      },
    };
    const profile = resolveProductLandingProfile(customSafron);
    assert.equal(profile.licenseTitle, "Sistem Kustom Terkelola");
    assert.equal(profile.showPricingTable, false);
    assert.ok(profile.capabilities.length >= 4);
  });

  it("builds subdomain and main-site URLs for localhost and production hosts", () => {
    assert.equal(
      buildProductSubdomainUrlFromHost("safron", "http:", "localhost:3000"),
      "http://safron.localhost:3000"
    );
    assert.equal(
      buildProductSubdomainUrlFromHost("anise", "https:", "helvetecha.tech"),
      "https://anise.helvetecha.tech"
    );
    assert.equal(
      buildProductSubdomainUrlFromHost("clove", "https:", "safron.helvetecha.tech"),
      "https://clove.helvetecha.tech"
    );
    assert.equal(
      buildProductSubdomainUrlFromHost("safron", "http:", "127.0.0.1:3000"),
      "/p/safron"
    );
    assert.equal(
      buildMainSiteUrlFromHost("http:", "safron.localhost:3000"),
      "http://localhost:3000"
    );
    assert.equal(
      buildMainSiteUrlFromHost("https:", "office.helvetecha.tech"),
      "https://helvetecha.tech"
    );
    assert.equal(
      buildProductSubdomainUrlFromHost("safron", "https:", "landing-page-hlvt.vercel.app"),
      "/p/safron"
    );
    assert.equal(
      buildMainSiteUrlFromHost("https:", "landing-page-hlvt.vercel.app"),
      "/"
    );
  });
});
