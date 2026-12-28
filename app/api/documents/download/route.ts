import { NextResponse } from "next/server";
import { resolveDocumentDownload } from "@/services/document.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "doc";
  const id = searchParams.get("id") || "";

  const outcome = await resolveDocumentDownload(type, id);

  if (outcome.kind === "not_found") {
    return NextResponse.json(
      { ok: false, error: outcome.error },
      { status: 404 }
    );
  }

  if (outcome.kind === "redirect") {
    return NextResponse.redirect(new URL(outcome.url, request.url));
  }

  return new NextResponse(new Uint8Array(outcome.buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${outcome.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
