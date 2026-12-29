import { NextResponse } from "next/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { ingestInboundWebhookEmail } from "@/services/email-inbox.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "email-inbound",
    maxRequests: 60,
    windowMs: 60 * 1000,
    skipCsrf: true,
  });
  if (blocked) return blocked;

  try {
    const rawBody = await request.text();
    const secret = request.headers.get("x-inbound-secret");
    const signatureHeader = request.headers.get("x-inbound-signature");
    const timestampHeader = request.headers.get("x-inbound-timestamp");

    const body = JSON.parse(rawBody || "{}") as {
      fromName?: string;
      fromEmail?: string;
      toEmail?: string;
      subject?: string;
      bodyText?: string;
      bodyHtml?: string;
      messageId?: string;
    };

    const result = await ingestInboundWebhookEmail({
      secret,
      signatureHeader,
      timestampHeader,
      rawBody,
      ...body,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ ok: true, id: result.id });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal menerima email masuk.",
      },
      { status: 500 }
    );
  }
}
