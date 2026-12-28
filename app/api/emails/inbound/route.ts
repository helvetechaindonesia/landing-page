import { NextResponse } from "next/server";
import { ingestInboundWebhookEmail } from "@/services/email-inbox.service";

export async function POST(request: Request) {
  try {
    const secret = request.headers.get("x-inbound-secret");
    const body = (await request.json()) as {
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
