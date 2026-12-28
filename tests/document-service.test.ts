import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildMinimalPdf,
  sanitizePdfText,
  slugifyFilename,
  wrapPdfLines,
} from "@/services/document.service";

describe("document.service", () => {
  it("sanitizes typography punctuation and PDF escape characters", () => {
    assert.equal(
      sanitizePdfText("Safron — “Super Tool” (Prime) · 100%"),
      'Safron - "Super Tool" \\(Prime\\) | 100%'
    );
  });

  it("wraps long text within max character width", () => {
    const lines = wrapPdfLines(
      "Helvetecha merancang sistem digital khusus mengikuti alur operasional perusahaan Anda.",
      30
    );
    assert.ok(lines.length >= 3);
    for (const line of lines) {
      assert.ok(line.length <= 30, `Line exceeded limit: ${line}`);
    }
  });

  it("slugifies document titles into safe download filenames", () => {
    assert.equal(
      slugifyFilename("Company Profile & Katalog 2026!"),
      "company-profile-katalog-2026"
    );
    assert.equal(slugifyFilename("!!!"), "dokumen-helvetecha");
  });

  it("generates a structurally valid PDF-1.4 buffer", () => {
    const pdf = buildMinimalPdf({
      eyebrow: "Publikasi Resmi",
      title: "Profil Perusahaan Helvetecha",
      meta: "PDF | Edisi 2026",
      summary: "Ringkasan profil dan standar rekayasa PT Helvetecha Digital Solusi.",
      bullets: ["Standar Arsitektur Bersih", "Transparansi Lisensi"],
      legalName: "PT Helvetecha Digital Solusi",
    });

    const content = pdf.toString("utf8");
    assert.ok(content.startsWith("%PDF-1.4\n"));
    assert.ok(content.includes("xref\n"));
    assert.ok(content.endsWith("%%EOF"));
    assert.ok(content.includes("PT Helvetecha Digital Solusi"));
  });
});
