import { cookies, headers } from "next/headers";
import { LANG_COOKIE, LANG_HEADER, type Lang, parseLang } from "@/lib/noir/lang";
import { paymentSurfaceFor, serverSurfaceInput, type PaymentSurface } from "@/lib/noir/surface";

/**
 * Language of this request. Pages get it from the middleware's header; server
 * routes have no such header, so they read the visitor's own language cookie.
 */
export async function requestLang(): Promise<Lang> {
  const store = await headers();
  const fromHeader = parseLang(store.get(LANG_HEADER));
  if (fromHeader) {
    return fromHeader;
  }
  const jar = await cookies();
  return parseLang(jar.get(LANG_COOKIE)?.value) ?? "en";
}

export async function requestSurface(): Promise<PaymentSurface> {
  const store = await headers();
  return paymentSurfaceFor(serverSurfaceInput(store.get("host")));
}

/** Origin the visitor used (https on Vercel, http on localhost). */
export async function requestOrigin(): Promise<string> {
  const store = await headers();
  const host = store.get("x-forwarded-host") ?? store.get("host") ?? "localhost:3000";
  const proto = store.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
