import { type NextRequest, NextResponse } from "next/server";
import { OAUTH_VERIFIER_COOKIE } from "@/lib/data/config";
import { authActions, clearSessionCookies, requireConfig } from "@/lib/data/client";
import { ensureOwnProfile } from "@/lib/data/users";
import { protectedSessionAllowed, serverSurfaceInput } from "@/lib/noir/surface";
import { waitlistEmailApproved } from "@/lib/data/waitlist";

function destination(request: NextRequest, path: string): URL {
  return new URL(path, request.url);
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const code = request.nextUrl.searchParams.get("insforge_code");
  const verifier = request.cookies.get(OAUTH_VERIFIER_COOKIE)?.value;
  const config = requireConfig();
  if (process.env.NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED !== "true" || !code || !verifier || !config) {
    return NextResponse.redirect(destination(request, "/sign-in?error=oauth"));
  }

  const actions = await authActions(config);
  const exchanged = await actions.exchangeOAuthCode(code, verifier);
  if (exchanged.error || !exchanged.data?.user) {
    await clearSessionCookies();
    const response = NextResponse.redirect(destination(request, "/sign-in?error=oauth"));
    response.cookies.delete(OAUTH_VERIFIER_COOKIE);
    return response;
  }

  if (
    !(await protectedSessionAllowed(
      serverSurfaceInput(request.headers.get("host")),
      exchanged.data.user,
      waitlistEmailApproved
    ))
  ) {
    await clearSessionCookies();
    const response = NextResponse.redirect(destination(request, "/sign-in?error=invite_only"));
    response.cookies.delete(OAUTH_VERIFIER_COOKIE);
    return response;
  }

  const profile = await ensureOwnProfile(exchanged.data?.user.profile?.name ?? undefined);
  if (!profile.ok) {
    await clearSessionCookies();
    const response = NextResponse.redirect(destination(request, "/sign-in?error=oauth"));
    response.cookies.delete(OAUTH_VERIFIER_COOKIE);
    return response;
  }

  const response = NextResponse.redirect(destination(request, "/page1"));
  response.cookies.delete(OAUTH_VERIFIER_COOKIE);
  return response;
}
