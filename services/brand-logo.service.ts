export interface BrandColorPreset {
  id: string;
  label: string;
  hex: string;
  isBrandColor?: boolean;
}

export const BRAND_LOGO_COLOR_PRESETS: BrandColorPreset[] = [
  { id: "emerald-600", label: "Hijau Merk", hex: "#059669", isBrandColor: true },
  { id: "emerald-700", label: "Hijau Gelap", hex: "#047857", isBrandColor: true },
  { id: "zinc-900", label: "Hitam Ink", hex: "#18181B", isBrandColor: true },
  { id: "teal-600", label: "Teal Aksen", hex: "#0D9488", isBrandColor: true },
  { id: "zinc-600", label: "Abu Editorial", hex: "#52525B" },
];

export const DEFAULT_BRAND_LOGO_COLOR = "#059669";
export const MAX_BRAND_SVG_BYTES = 256 * 1024; // 256 KB

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function normalizeLogoHexColor(input?: string | null): string {
  const trimmed = (input || "").trim();
  if (!HEX_COLOR_RE.test(trimmed)) {
    return DEFAULT_BRAND_LOGO_COLOR;
  }
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

export interface BrandSvgProcessResult {
  ok: boolean;
  svg?: string;
  error?: string;
}

function isNoneOrTransparent(val: string): boolean {
  const normalized = val.trim().toLowerCase().replace(/!important$/i, "").trim();
  return (
    normalized === "none" ||
    normalized === "transparent" ||
    normalized === "rgba(0,0,0,0)" ||
    normalized === "rgba(0, 0, 0, 0)"
  );
}

function parseNumericAttr(tag: string, attrName: string): number | null {
  const match = tag.match(
    new RegExp(`\\b${attrName}\\s*=\\s*["']\\s*([0-9]+(?:\\.[0-9]+)?)(?:px)?\\s*["']`, "i")
  );
  if (!match) return null;
  const num = Number.parseFloat(match[1]);
  return Number.isFinite(num) ? num : null;
}

function getAttrValue(tag: string, attrName: string): string | null {
  const match = tag.match(
    new RegExp(`\\b${attrName}\\s*=\\s*["']([^"']*)["']`, "i")
  );
  return match ? match[1] : null;
}

function hasOpaqueFullCanvasRect(
  innerBody: string,
  vbWidth: number | null,
  vbHeight: number | null
): boolean {
  const rectRegex = /<rect\b[^>]*>/gi;
  let match: RegExpExecArray | null;

  while ((match = rectRegex.exec(innerBody)) !== null) {
    const rectTag = match[0];

    // Check if rect is hidden/transparent
    const fillAttr = getAttrValue(rectTag, "fill");
    const styleAttr = getAttrValue(rectTag, "style") || "";
    const opacityAttr = getAttrValue(rectTag, "opacity");
    const fillOpacityAttr = getAttrValue(rectTag, "fill-opacity");

    if (opacityAttr === "0" || fillOpacityAttr === "0") continue;

    const styleFillMatch = styleAttr.match(/\bfill\s*:\s*([^;]+)/i);
    const effectiveFill = styleFillMatch
      ? styleFillMatch[1]
      : fillAttr !== null
        ? fillAttr
        : "#000000"; // SVG default rect fill is opaque black

    if (isNoneOrTransparent(effectiveFill)) continue;

    const rawW = (getAttrValue(rectTag, "width") || "").trim();
    const rawH = (getAttrValue(rectTag, "height") || "").trim();
    const rawX = parseNumericAttr(rectTag, "x") ?? 0;
    const rawY = parseNumericAttr(rectTag, "y") ?? 0;

    // Case 1: width="100%" height="100%"
    if (rawW === "100%" && rawH === "100%") {
      return true;
    }

    // Case 2: rect covers >= 98% of the viewBox canvas starting near (0,0)
    if (vbWidth && vbHeight && vbWidth > 0 && vbHeight > 0) {
      const numW = parseNumericAttr(rectTag, "width");
      const numH = parseNumericAttr(rectTag, "height");
      if (
        numW !== null &&
        numH !== null &&
        rawX <= vbWidth * 0.02 &&
        rawY <= vbHeight * 0.02 &&
        numW >= vbWidth * 0.98 &&
        numH >= vbHeight * 0.98
      ) {
        return true;
      }
    }
  }

  return false;
}

function recolorCssBlock(css: string): string {
  // Reject/strip external URLs or @import inside inline <style>
  const safeCss = css
    .replace(/@import\b[^;]*;?/gi, "")
    .replace(/expression\s*\([^)]*\)/gi, "")
    .replace(/url\s*\(\s*["']?\s*(?:https?:|\/\/|javascript:|data:)[^)]*\)/gi, "none");

  return safeCss
    .replace(/\b(fill|stroke)\s*:\s*([^;}"']+)/gi, (full, prop: string, val: string) => {
      if (isNoneOrTransparent(val)) return full;
      return `${prop}:currentColor`;
    });
}

function recolorSvgBody(body: string): string {
  // 1. Recolor internal <style> blocks (e.g. Adobe Illustrator .cls-1 / .st0 rules)
  let output = body.replace(
    /<style\b[^>]*>([\s\S]*?)<\/style>/gi,
    (_m, cssContent: string) => `<style>${recolorCssBlock(cssContent)}</style>`
  );

  // 2. Recolor fill="..." and stroke="..." attributes on all vector elements
  output = output.replace(
    /\b(fill|stroke)\s*=\s*["']([^"']*)["']/gi,
    (full, prop: string, val: string) => {
      if (isNoneOrTransparent(val)) return full;
      return `${prop}="currentColor"`;
    }
  );

  // 3. Recolor inline style="...fill:...;stroke:..."
  output = output.replace(
    /\bstyle\s*=\s*["']([^"']*)["']/gi,
    (_full, styleVal: string) => `style="${recolorCssBlock(styleVal)}"`
  );

  return output;
}

export function validateAndProcessBrandSvg(
  rawText: string,
  fileMeta?: { name?: string; type?: string; size?: number }
): BrandSvgProcessResult {
  if (fileMeta?.name) {
    const lowerName = fileMeta.name.trim().toLowerCase();
    if (!lowerName.endsWith(".svg")) {
      return {
        ok: false,
        error: "Format logo wajib SVG (.svg). File PNG/JPG/WEBP tidak diperbolehkan.",
      };
    }
  }

  if (fileMeta?.type) {
    const lowerType = fileMeta.type.trim().toLowerCase();
    if (lowerType && !lowerType.includes("svg")) {
      return {
        ok: false,
        error: "Tipe file wajib image/svg+xml (SVG vektor).",
      };
    }
  }

  const byteLength = fileMeta?.size ?? Buffer.byteLength(rawText || "", "utf8");
  if (byteLength > MAX_BRAND_SVG_BYTES) {
    return {
      ok: false,
      error: "Ukuran file SVG melebihi batas maksimum 256 KB.",
    };
  }

  const trimmed = (rawText || "")
    .replace(/^\uFEFF/, "")
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  if (!trimmed) {
    return { ok: false, error: "File SVG kosong." };
  }

  // Strict security checks (anti-XSS / anti-script injection)
  if (
    /<(script|foreignObject|iframe|object|embed|audio|video)\b/i.test(trimmed) ||
    /\bon[a-z]+\s*=/i.test(trimmed) ||
    /\b(?:javascript|vbscript)\s*:/i.test(trimmed) ||
    /data\s*:\s*text\/html/i.test(trimmed)
  ) {
    return {
      ok: false,
      error:
        "File SVG ditolak karena mengandung elemen/skrip tidak aman (script, event handler, atau foreignObject).",
    };
  }

  if (/<image\b/i.test(trimmed)) {
    return {
      ok: false,
      error:
        "Logo SVG harus murni vektor transparan tanpa gambar raster (<image>) di dalamnya.",
    };
  }

  const svgMatch = trimmed.match(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/i);
  if (!svgMatch) {
    return {
      ok: false,
      error: "Markup <svg> tidak valid. Pastikan file merupakan vektor SVG asli.",
    };
  }

  const openAttrs = svgMatch[1] || "";
  const rawInner = (svgMatch[2] || "")
    .replace(/<metadata\b[^>]*>[\s\S]*?<\/metadata>/gi, "")
    .trim();

  if (!rawInner) {
    return {
      ok: false,
      error: "File SVG tidak memiliki elemen vektor di dalamnya.",
    };
  }

  // Enforce transparent background on root <svg>
  const rootStyle = getAttrValue(openAttrs, "style") || "";
  const bgMatch = rootStyle.match(/\bbackground(?:-color)?\s*:\s*([^;]+)/i);
  if (bgMatch && !isNoneOrTransparent(bgMatch[1])) {
    return {
      ok: false,
      error:
        "Logo SVG wajib berlatar transparan (terdeteksi warna background pada tag <svg>).",
    };
  }

  // Resolve viewBox dimensions
  let viewBox = getAttrValue(openAttrs, "viewBox")?.trim() || "";
  let vbWidth: number | null = null;
  let vbHeight: number | null = null;

  if (viewBox) {
    const parts = viewBox.split(/[\s,]+/).map((n) => Number.parseFloat(n));
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      vbWidth = parts[2];
      vbHeight = parts[3];
    }
  } else {
    const rootW = parseNumericAttr(openAttrs, "width");
    const rootH = parseNumericAttr(openAttrs, "height");
    if (rootW && rootH && rootW > 0 && rootH > 0) {
      vbWidth = rootW;
      vbHeight = rootH;
      viewBox = `0 0 ${rootW} ${rootH}`;
    } else {
      vbWidth = 100;
      vbHeight = 100;
      viewBox = "0 0 100 100";
    }
  }

  // Enforce transparent background (reject solid full-canvas <rect>)
  if (hasOpaqueFullCanvasRect(rawInner, vbWidth, vbHeight)) {
    return {
      ok: false,
      error:
        "Logo SVG wajib berlatar transparan. Terdeteksi kotak background penuh di dalam SVG—hapus layer background lalu unggah ulang.",
    };
  }

  const normalizedInner = recolorSvgBody(rawInner);
  const cleanSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="currentColor" aria-hidden="true">${normalizedInner}</svg>`;

  return {
    ok: true,
    svg: cleanSvg,
  };
}
