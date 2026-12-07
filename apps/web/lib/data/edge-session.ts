import { SESSION_COOKIE_NAMES } from "@app/backend";
import type { NextRequest } from "next/server";

const ACCESS_COOKIE = SESSION_COOKIE_NAMES[0];
const REFRESH_COOKIE = SESSION_COOKIE_NAMES[1];
const REFRESH_LEEWAY_MS = 60_000;

function jwtExpiry(token: string): number | null {
  const payload = token.split(".")[1];
  if (!payload) {
    return null;
  }
  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const parsed = JSON.parse(json) as { exp?: unknown };
    return typeof parsed.exp === "number" && Number.isFinite(parsed.exp) ? parsed.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** True when the access cookie is a JWT that is still outside the refresh window. */
export function accessTokenIsCurrent(request: NextRequest): boolean {
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) {
    return false;
  }
  const expires = jwtExpiry(token);
  if (expires === null) {
    return false;
  }
  return expires > Date.now() + REFRESH_LEEWAY_MS;
}

export function hasAccessCookie(request: NextRequest): boolean {
  return Boolean(request.cookies.get(ACCESS_COOKIE)?.value);
}

export function hasRefreshCookie(request: NextRequest): boolean {
  return Boolean(request.cookies.get(REFRESH_COOKIE)?.value);
}
