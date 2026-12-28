import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateMediaDescriptor } from "@/services/media.service";

describe("media.service", () => {
  it("accepts valid image, document, and video uploads into correct folders", () => {
    const img = validateMediaDescriptor({
      name: "banner_safron.png",
      size: 2 * 1024 * 1024,
    });
    assert.equal(img.valid, true);
    assert.equal(img.folder, "images");
    assert.equal(img.contentType, "image/png");

    const doc = validateMediaDescriptor({
      name: "company-profile.pdf",
      size: 10 * 1024 * 1024,
    });
    assert.equal(doc.valid, true);
    assert.equal(doc.folder, "documents");
    assert.equal(doc.contentType, "application/pdf");

    const vid = validateMediaDescriptor({
      name: "safron-reel.mp4",
      size: 30 * 1024 * 1024,
    });
    assert.equal(vid.valid, true);
    assert.equal(vid.folder, "videos");
    assert.equal(vid.contentType, "video/mp4");
  });

  it("rejects unsupported extensions and oversized files", () => {
    const exe = validateMediaDescriptor({ name: "payload.exe", size: 1024 });
    assert.equal(exe.valid, false);

    const svg = validateMediaDescriptor({ name: "xss.svg", size: 1024 });
    assert.equal(svg.valid, false);

    const hugeImage = validateMediaDescriptor({
      name: "giant.png",
      size: 9 * 1024 * 1024,
    });
    assert.equal(hugeImage.valid, false);

    const hugeVideo = validateMediaDescriptor({
      name: "giant.mp4",
      size: 45 * 1024 * 1024,
    });
    assert.equal(hugeVideo.valid, false);
  });
});
