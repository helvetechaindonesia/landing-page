import { NextResponse } from "next/server";
import { readSiteCMSFromSupabase } from "@/lib/cms-supabase";

export const dynamic = "force-dynamic";

function sanitizePdfText(input: string): string {
  return input
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/·/g, "|")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = sanitizePdfText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildMinimalPdf(opts: {
  eyebrow: string;
  title: string;
  meta: string;
  summary: string;
  bullets: string[];
  legalName: string;
}): Buffer {
  const commands: string[] = [];
  let y = 770;

  const pushText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    font: "F1" | "F2" = "F1",
    rgb: [number, number, number] = [0.09, 0.09, 0.11]
  ) => {
    commands.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x} ${yPos} Tm (${sanitizePdfText(text)}) Tj ET`
    );
  };

  // Top emerald accent bar
  commands.push("0.02 0.59 0.41 rg 54 798 487 4 re f");

  pushText("HELVETECHA  |  DOKUMENTASI RESMI", 54, y, 9, "F2", [0.02, 0.59, 0.41]);
  y -= 20;
  pushText(opts.eyebrow.toUpperCase(), 54, y, 9, "F1", [0.45, 0.45, 0.48]);
  y -= 28;

  for (const line of wrapLines(opts.title, 44)) {
    pushText(line, 54, y, 20, "F2", [0.09, 0.09, 0.11]);
    y -= 26;
  }

  y -= 4;
  pushText(opts.meta, 54, y, 10, "F1", [0.02, 0.59, 0.41]);
  y -= 18;
  commands.push("0.88 0.88 0.89 rg 54 " + y + " 487 1 re f");
  y -= 26;

  pushText("RINGKASAN DOKUMEN", 54, y, 10, "F2", [0.09, 0.09, 0.11]);
  y -= 18;

  for (const line of wrapLines(opts.summary, 82)) {
    pushText(line, 54, y, 11, "F1", [0.25, 0.25, 0.28]);
    y -= 17;
  }

  if (opts.bullets.length > 0) {
    y -= 14;
    pushText("POIN UTAMA", 54, y, 10, "F2", [0.09, 0.09, 0.11]);
    y -= 18;

    for (const bullet of opts.bullets) {
      const wrapped = wrapLines(bullet, 78);
      wrapped.forEach((line, i) => {
        const prefix = i === 0 ? "- " : "  ";
        pushText(`${prefix}${line}`, 58, y, 10.5, "F1", [0.22, 0.22, 0.25]);
        y -= 16;
      });
      y -= 4;
    }
  }

  // Footer
  commands.push("0.88 0.88 0.89 rg 54 68 487 1 re f");
  pushText(
    `(c) ${new Date().getFullYear()} ${opts.legalName}  |  helvetecha.com`,
    54,
    50,
    9,
    "F1",
    [0.45, 0.45, 0.48]
  );

  const streamContent = commands.join("\n");
  const streamLen = Buffer.byteLength(streamContent, "utf8");

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefPos = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "dokumen-helvetecha"
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "doc";
  const id = searchParams.get("id") || "";

  const cms = await readSiteCMSFromSupabase();

  if (type === "genesis") {
    const item = cms.genesisArchive.find((g) => g.index === id);
    if (!item) {
      return NextResponse.json(
        { ok: false, error: "Dokumen rekam jejak tidak ditemukan." },
        { status: 404 }
      );
    }

    if (item.fileUrl) {
      return NextResponse.redirect(new URL(item.fileUrl, request.url));
    }

    const pdf = buildMinimalPdf({
      eyebrow: `${item.badge} | ${item.category}`,
      title: item.title,
      meta: `Lini Produk: ${item.productLine}  |  Kode Arsip: ${item.index}`,
      summary: item.desc,
      bullets: [
        "Deklarasi resmi portofolio & ruang kolaborasi RnD Helvetecha (Genesis).",
        `Implementasi dan validasi modul pada lini produk ${item.productLine}.`,
        "Dokumen ini disediakan secara terbuka untuk tinjauan publik dan calon mitra.",
      ],
      legalName: cms.brand.legalName,
    });

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${slugify(item.title)}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const doc = cms.documents.find((d) => d.id === id);
  if (!doc) {
    return NextResponse.json(
      { ok: false, error: "Dokumen tidak ditemukan." },
      { status: 404 }
    );
  }

  if (doc.fileUrl) {
    return NextResponse.redirect(new URL(doc.fileUrl, request.url));
  }

  const pdf = buildMinimalPdf({
    eyebrow: doc.categoryLabel,
    title: doc.title,
    meta: `${doc.format}  |  ${doc.edition}`,
    summary: doc.summary,
    bullets: doc.keyPoints,
    legalName: cms.brand.legalName,
  });

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${slugify(doc.title)}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
