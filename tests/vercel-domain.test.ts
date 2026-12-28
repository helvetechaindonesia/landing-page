import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeProductSubdomainDiff,
  normalizeProductSubdomainSlug,
  syncProductSubdomainsWithVercel,
} from "@/services/vercel-domain.service";

describe("vercel-domain.service", () => {
  it("normalizes valid product slugs and rejects reserved infrastructure subdomains", () => {
    assert.equal(normalizeProductSubdomainSlug("Safron"), "safron");
    assert.equal(normalizeProductSubdomainSlug("  Vanilla Pro! "), "vanilla-pro");
    assert.equal(normalizeProductSubdomainSlug("office"), null);
    assert.equal(normalizeProductSubdomainSlug("www"), null);
    assert.equal(normalizeProductSubdomainSlug("api"), null);
    assert.equal(normalizeProductSubdomainSlug("mail-gateway"), null);
    assert.equal(normalizeProductSubdomainSlug("undangan-musyda"), null);
    assert.equal(normalizeProductSubdomainSlug("---"), null);
  });

  it("computes added and removed product subdomains accurately while ignoring reserved slugs", () => {
    const diff = computeProductSubdomainDiff(
      ["safron", "anise", "cinnamon", "office"],
      ["safron", "anise", "vanilla", "api"],
      "helvetecha.tech"
    );

    assert.deepEqual(diff.added, ["vanilla.helvetecha.tech"]);
    assert.deepEqual(diff.removed, ["cinnamon.helvetecha.tech"]);
  });

  it("returns unconfigured no-op safely when VERCEL_API_TOKEN is absent", async () => {
    const prevToken = process.env.VERCEL_API_TOKEN;
    delete process.env.VERCEL_API_TOKEN;
    try {
      const result = await syncProductSubdomainsWithVercel(
        ["safron"],
        ["safron", "vanilla"]
      );
      assert.equal(result.configured, false);
      assert.deepEqual(result.errors, []);
    } finally {
      if (prevToken !== undefined) process.env.VERCEL_API_TOKEN = prevToken;
    }
  });
});
