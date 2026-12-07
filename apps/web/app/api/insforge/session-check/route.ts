import { NextResponse } from "next/server";
import { probeCurrentSession } from "@/lib/data/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const status = await probeCurrentSession(request.headers.get("host"));
  if (status === "in") {
    return new NextResponse(null, { status: 204 });
  }
  if (status === "unavailable") {
    return new NextResponse(null, { status: 503 });
  }
  if (status === "denied") {
    return new NextResponse(null, { status: 403 });
  }
  return new NextResponse(null, { status: 401 });
}
