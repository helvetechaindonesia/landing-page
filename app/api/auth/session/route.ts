import { NextResponse } from "next/server";
import { getOfficeSessionInfo } from "@/services/auth.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const info = await getOfficeSessionInfo();
  return NextResponse.json(info, {
    headers: { "Cache-Control": "no-store" },
  });
}
