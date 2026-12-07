import { type NextRequest, NextResponse } from "next/server";
import { continueWithSession, copySessionCookies } from "@/lib/data/session";
import { shellSafeRefreshNext } from "@/lib/shell/account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const next = shellSafeRefreshNext(request.nextUrl.searchParams.get("next"));
  const { response, signedIn, unavailable } = await continueWithSession(request);
  if (unavailable) {
    return new NextResponse("Session service unavailable", {
      status: 503,
      headers: { "retry-after": "5" },
    });
  }
  const target = signedIn ? new URL(next, request.url) : new URL("/sign-in", request.url);
  return copySessionCookies(response, NextResponse.redirect(target));
}
