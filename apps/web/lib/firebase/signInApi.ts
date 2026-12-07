import {
  isPreviewHost,
  type MagicLinkSender,
  magicLinkContinueUrl,
  magicLinkSender,
} from "./paths.ts";

const PREVIEW_HOST = "omniagent-ph0lr7ixw-amit-levins-projects.vercel.app";

export function previewHostFrom(requestUrl: string, forwardedHost: string | null): string {
  const first = (forwardedHost ?? "").split(",")[0]?.trim() ?? "";
  const raw = first || new URL(requestUrl).hostname;
  return raw.split(":")[0] ?? "";
}

export function domainListAfter(host: string, current: readonly string[]): string[] | null {
  if (!isPreviewHost(host)) {
    return null;
  }
  if (current.includes(host)) {
    return current.slice();
  }
  return [...current, host];
}

export type MagicLinkPlan =
  | { ok: false; status: 400; error: "bad email" | "bad origin" }
  | { ok: true; sender: MagicLinkSender; continueUrl: string };

export function planMagicLink(input: {
  email: string;
  origin: string;
  resendKeySet: boolean;
  resendFromSet: boolean;
  emailOk: boolean;
}): MagicLinkPlan {
  if (!input.emailOk) {
    return { ok: false, status: 400, error: "bad email" };
  }
  const continueUrl = magicLinkContinueUrl(input.origin);
  if (!continueUrl) {
    return { ok: false, status: 400, error: "bad origin" };
  }
  return {
    ok: true,
    sender: magicLinkSender({
      resendKeySet: input.resendKeySet,
      resendFromSet: input.resendFromSet,
    }),
    continueUrl,
  };
}

export function authorizedDomainNote(
  status: number,
  body: { ok?: boolean; host?: string; error?: unknown; missing?: unknown } | null
): string {
  const missing = Array.isArray(body?.missing)
    ? body.missing.filter((name): name is string => typeof name === "string" && name.length > 0)
    : [];
  if (missing.length > 0) {
    return `Authorized domain missing env: ${missing.join(", ")}`;
  }
  if (body?.ok && typeof body.host === "string" && body.host) {
    return `Authorized domain includes ${body.host}.`;
  }
  if (typeof body?.error === "string" && body.error) {
    return `Authorized domain: ${body.error}`;
  }
  return `Authorized domain request failed (${status}).`;
}

export function previewHostIsListed(): boolean {
  return isPreviewHost(PREVIEW_HOST);
}
