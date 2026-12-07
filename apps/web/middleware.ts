import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server";
import { accessTokenIsCurrent, hasAccessCookie, hasRefreshCookie } from "@/lib/data/edge-session";
import {
  LANG_COOKIE,
  LANG_COOKIE_MAX_AGE,
  LANG_HEADER,
  parseLang,
  resolveLang,
} from "@/lib/noir/lang";
import {
  COMING_SOON_API,
  comingSoonAllows,
  inviteBetaAllowsPath,
  inviteBetaEnabled,
  isNoirPage,
  serverSurfaceInput,
  surfaceFor,
} from "@/lib/noir/surface";
import { shellBackend, shellRequiresSession, shellRouteIsPublic } from "@/lib/shell/account";

function notFound(): NextResponse {
  return new NextResponse("Not found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" },
  });
}

/** Noir pages get their language in a request header; a `?lang=` choice is kept in a cookie. */
function noirPage(request: NextRequest): NextResponse {
  const asked = parseLang(request.nextUrl.searchParams.get("lang"));
  const lang = resolveLang(asked, request.cookies.get(LANG_COOKIE)?.value);
  const headers = new Headers(request.headers);
  headers.set(LANG_HEADER, lang);
  const response = NextResponse.next({ request: { headers } });
  if (asked) {
    response.cookies.set(LANG_COOKIE, asked, {
      path: "/",
      maxAge: LANG_COOKIE_MAX_AGE,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  return response;
}

function refreshRedirect(request: NextRequest): NextResponse {
  const refresh = new URL("/api/insforge/refresh", request.url);
  refresh.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(refresh);
}

async function sessionGate(request: NextRequest, beta: boolean): Promise<NextResponse> {
  const backend = beta ? "insforge" : shellBackend(process.env.NEXT_PUBLIC_DATA_BACKEND);
  if (!shellRequiresSession(backend)) {
    return NextResponse.next();
  }
  const { pathname } = request.nextUrl;
  if (shellRouteIsPublic(pathname)) {
    return NextResponse.next();
  }
  const refresh = hasRefreshCookie(request);
  if (!hasAccessCookie(request) && !refresh) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  // A local JWT decode can only send an old cookie to the refresh route.
  // It never admits the request. InsForge checks the signature.
  if (!accessTokenIsCurrent(request) && refresh) {
    return refreshRedirect(request);
  }
  try {
    const probe = await fetch(new URL("/api/insforge/session-check", request.url), {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      cache: "no-store",
    });
    if (probe.status === 204) {
      return NextResponse.next();
    }
    if (probe.status === 401 || probe.status === 403 || (beta && probe.status === 503)) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    if (probe.status >= 500) {
      return new NextResponse("Session service unavailable", { status: 503, headers: { "retry-after": "5" } });
    }
  } catch {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  if (refresh) {
    return refreshRedirect(request);
  }
  return NextResponse.redirect(new URL("/sign-in", request.url));
}

export default async function middleware(request: NextRequest, _event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  const input = serverSurfaceInput(request.headers.get("host"));
  const surface = surfaceFor(input);
  const beta = inviteBetaEnabled(input);

  if (beta && !inviteBetaAllowsPath(pathname)) {
    return notFound();
  }

  if (surface === "coming-soon" && !comingSoonAllows(pathname)) {
    return notFound();
  }
  if (isNoirPage(pathname)) {
    return noirPage(request);
  }
  if (surface === "coming-soon" || (COMING_SOON_API as readonly string[]).includes(pathname)) {
    return NextResponse.next();
  }
  return sessionGate(request, beta);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
