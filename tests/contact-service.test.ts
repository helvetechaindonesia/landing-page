import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildGmailUrl,
  buildWaUrl,
  formatDisplayPhone,
  normalizeWaNumber,
} from "@/services/contact.service";

describe("contact.service", () => {
  it("normalizes Indonesian local numbers starting with 0 to 62", () => {
    assert.equal(normalizeWaNumber("081931315944"), "6281931315944");
    assert.equal(normalizeWaNumber("0819-3131-5944"), "6281931315944");
    assert.equal(normalizeWaNumber("+62 819-3131-5944"), "6281931315944");
  });

  it("formats display phone numbers consistently", () => {
    assert.equal(formatDisplayPhone("081931315944"), "+62 819-3131-5944");
    assert.equal(formatDisplayPhone("6281931315944"), "+62 819-3131-5944");
  });

  it("builds valid encoded WhatsApp URLs", () => {
    const url = buildWaUrl("081931315944", "Halo Tim Helvetecha & Mitra");
    assert.equal(
      url,
      "https://wa.me/6281931315944?text=Halo%20Tim%20Helvetecha%20%26%20Mitra"
    );
  });

  it("builds valid Gmail web compose URLs", () => {
    const url = buildGmailUrl(
      "support@helvetecha.tech",
      "Konsultasi Safron",
      "Halo Tim,\nMohon info."
    );
    assert.ok(url.startsWith("https://mail.google.com/mail/?view=cm&fs=1"));
    assert.ok(url.includes("to=support%40helvetecha.tech"));
    assert.ok(url.includes("su=Konsultasi%20Safron"));
    assert.ok(url.includes("body=Halo%20Tim%2C%0AMohon%20info."));
  });
});
