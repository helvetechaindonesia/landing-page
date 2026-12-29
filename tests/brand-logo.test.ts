import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BRAND_LOGO_COLOR_PRESETS,
  DEFAULT_BRAND_LOGO_COLOR,
  normalizeLogoHexColor,
  validateAndProcessBrandSvg,
} from "@/services/brand-logo.service";

describe("brand-logo.service", () => {
  it("rejects non-SVG file extensions and MIME types", () => {
    const pngRes = validateAndProcessBrandSvg("<svg></svg>", {
      name: "logo.png",
      type: "image/png",
      size: 120,
    });
    assert.equal(pngRes.ok, false);

    const jpgRes = validateAndProcessBrandSvg("<svg></svg>", {
      name: "logo.jpg",
      type: "image/jpeg",
      size: 120,
    });
    assert.equal(jpgRes.ok, false);
  });

  it("rejects XSS payloads, event handlers, and embedded raster images", () => {
    const scriptSvg = `<svg viewBox="0 0 24 24"><script>alert(1)</script><path d="M0 0h24v24"/></svg>`;
    assert.equal(validateAndProcessBrandSvg(scriptSvg).ok, false);

    const eventSvg = `<svg viewBox="0 0 24 24" onload="alert(1)"><path d="M0 0h24v24"/></svg>`;
    assert.equal(validateAndProcessBrandSvg(eventSvg).ok, false);

    const foreignObjSvg = `<svg viewBox="0 0 24 24"><foreignObject><div>x</div></foreignObject></svg>`;
    assert.equal(validateAndProcessBrandSvg(foreignObjSvg).ok, false);

    const rasterSvg = `<svg viewBox="0 0 24 24"><image href="data:image/png;base64,AAAA" width="24" height="24"/></svg>`;
    assert.equal(validateAndProcessBrandSvg(rasterSvg).ok, false);
  });

  it("enforces transparent background and rejects full-canvas solid backgrounds", () => {
    const solidRect100 = `<svg viewBox="0 0 100 100"><rect width="100%" height="100%" fill="#ffffff"/><path d="M10 10h80v80" fill="#000"/></svg>`;
    assert.equal(validateAndProcessBrandSvg(solidRect100).ok, false);

    const solidRectVb = `<svg viewBox="0 0 100 100"><rect x="0" y="0" width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="20"/></svg>`;
    assert.equal(validateAndProcessBrandSvg(solidRectVb).ok, false);

    const solidRootBg = `<svg viewBox="0 0 100 100" style="background-color:#ffffff"><circle cx="50" cy="50" r="20"/></svg>`;
    assert.equal(validateAndProcessBrandSvg(solidRootBg).ok, false);

    // Transparent full rect (fill="none") IS allowed (common in Lucide/Figma export bounds)
    const transparentBound = `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="none"/><path d="M10 10L90 90" stroke="#ff0000" stroke-width="6"/></svg>`;
    const res = validateAndProcessBrandSvg(transparentBound);
    assert.equal(res.ok, true);
    assert.ok(res.svg?.includes('stroke="currentColor"'));
    assert.ok(res.svg?.includes('fill="none"'));
  });

  it("recolors arbitrary SVG fills, strokes, gradients, and Illustrator CSS rules to currentColor", () => {
    const illustratorSvg = `<?xml version="1.0" encoding="UTF-8"?>
      <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">
        <style>.cls-1{fill:#1d4ed8;stroke:#dc2626;}</style>
        <path class="cls-1" d="M8 8h48v48H8z"/>
        <circle cx="32" cy="32" r="12" fill="url(#grad1)" style="stroke:#f59e0b;fill:#111827"/>
      </svg>`;

    const result = validateAndProcessBrandSvg(illustratorSvg, {
      name: "helvetecha-mark.svg",
      type: "image/svg+xml",
    });

    assert.equal(result.ok, true);
    assert.ok(result.svg);
    assert.ok(result.svg.includes('viewBox="0 0 64 64"'));
    assert.ok(result.svg.includes('fill="currentColor"'));
    assert.ok(result.svg.includes("fill:currentColor"));
    assert.ok(result.svg.includes("stroke:currentColor"));
    assert.ok(!result.svg.includes("#1d4ed8"));
    assert.ok(!result.svg.includes("#dc2626"));
    assert.ok(!result.svg.includes("#f59e0b"));
    assert.ok(!result.svg.includes("url(#grad1)"));
  });

  it("normalizes hex brand colors and includes Helvetecha brand presets", () => {
    assert.equal(normalizeLogoHexColor("#059669"), "#059669");
    assert.equal(normalizeLogoHexColor("#0f0"), "#00FF00");
    assert.equal(normalizeLogoHexColor("invalid"), DEFAULT_BRAND_LOGO_COLOR);
    assert.ok(BRAND_LOGO_COLOR_PRESETS.some((p) => p.hex === "#059669" && p.isBrandColor));
  });
});
