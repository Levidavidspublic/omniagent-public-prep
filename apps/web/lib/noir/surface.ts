// Which surface a request gets.
//
//   coming-soon  production: only the coming-soon set answers, everything
//                else is 404. No sign-in, no app routes, paid plans closed.
//   app          previews and local runs: the full app.
//
// Production is decided two ways on purpose (Vercel's own environment name and
// the live host names), so one missing variable can never open the app there.

export type Surface = "coming-soon" | "app";
export type PaymentSurface = Surface | "invite-beta";

export const PRODUCTION_HOSTS = ["www.omniagent1.dev", "omniagent1.dev"] as const;

export type SurfaceInput = {
  vercelEnv?: string | undefined;
  /** Set to "coming-soon" to rehearse the production surface elsewhere. It can never widen production. */
  override?: string | undefined;
  host?: string | null | undefined;
  productionSurface?: string | undefined;
  /** Optional comma-separated hosts that receive the same fail-closed treatment as the built-ins. */
  productionHosts?: string | undefined;
  inviteEmails?: string | undefined;
};

function bareHost(host: string | null | undefined): string {
  return (host ?? "").trim().toLowerCase().replace(/:\d+$/, "");
}

export function serverSurfaceInput(host?: string | null): SurfaceInput {
  return {
    vercelEnv: process.env.VERCEL_ENV,
    override: process.env.OMNI_SURFACE,
    host,
    productionSurface: process.env.OMNI_PRODUCTION_SURFACE,
    productionHosts: process.env.OMNI_PRODUCTION_HOSTS,
    inviteEmails: process.env.BETA_ALLOWLIST_EMAILS,
  };
}

function configuredProductionHosts(value: string | undefined): ReadonlySet<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((host) => bareHost(host))
      .filter(Boolean)
  );
}

export function isProductionRequest(
  input: Pick<SurfaceInput, "vercelEnv" | "host" | "productionHosts">
): boolean {
  const host = bareHost(input.host);
  return (
    input.vercelEnv === "production" ||
    (PRODUCTION_HOSTS as readonly string[]).includes(host) ||
    configuredProductionHosts(input.productionHosts).has(host)
  );
}

/** Parse the server-only invite setting. Its contents must never cross the server boundary. */
export function parseInviteEmails(value: string | undefined): ReadonlySet<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  );
}

/** Production beta is web/InsForge-only and has no checkout or Firebase shell. */
export function inviteBetaAllowsPath(pathname: string): boolean {
  return !(
    pathname === "/firebase" ||
    pathname.startsWith("/firebase/") ||
    pathname === "/api/firebase" ||
    pathname.startsWith("/api/firebase/") ||
    pathname === "/checkout" ||
    pathname.startsWith("/checkout/") ||
    pathname === "/api/checkout" ||
    pathname.startsWith("/api/checkout/")
  );
}

export function inviteBetaEnabled(input: SurfaceInput): boolean {
  return (
    isProductionRequest(input) &&
    input.override !== "coming-soon" &&
    input.productionSurface === "invite-beta" &&
    parseInviteEmails(input.inviteEmails).size > 0
  );
}

/** Production fails closed; elsewhere only a truly unset list preserves open preview/local OTP. */
export function inviteEmailAllowed(input: SurfaceInput, email: unknown): boolean {
  if (typeof email !== "string" || !email.trim()) {
    return false;
  }
  const invites = parseInviteEmails(input.inviteEmails);
  if (isProductionRequest(input)) {
    return inviteBetaEnabled(input) && invites.has(email.trim().toLowerCase());
  }
  return input.inviteEmails === undefined || invites.has(email.trim().toLowerCase());
}

/** Shared async seam used before either OTP quota or provider work. */
export async function guardInviteEmail<T>(
  input: SurfaceInput,
  email: unknown,
  admitted: () => Promise<T>,
  approved: (email: string) => Promise<boolean> = async () => false
): Promise<T | "invite_only"> {
  if (typeof email !== "string" || !email.trim()) {
    return "invite_only";
  }
  return inviteEmailAllowed(input, email) || (await approved(email)) ? admitted() : "invite_only";
}

export type VerifiedEmailUser = {
  email?: string | null;
  emailVerified?: boolean | null;
  email_verified?: boolean | null;
};

export function verifiedInviteUserAllowed(input: SurfaceInput, user: unknown): boolean {
  if (!inviteBetaEnabled(input) || !user || typeof user !== "object") {
    return false;
  }
  const candidate = user as VerifiedEmailUser;
  if (candidate.emailVerified !== true && candidate.email_verified !== true) {
    return false;
  }
  return inviteEmailAllowed(input, candidate.email);
}

/** Preview/local sessions remain open; every production session must be a verified beta invitee. */
export async function protectedSessionAllowed(
  input: SurfaceInput,
  user: unknown,
  approved: (email: string) => Promise<boolean> = async () => false
): Promise<boolean> {
  if (!isProductionRequest(input)) {
    return true;
  }
  if (!inviteBetaEnabled(input) || !user || typeof user !== "object") {
    return false;
  }
  const candidate = user as VerifiedEmailUser;
  if (candidate.emailVerified !== true && candidate.email_verified !== true) {
    return false;
  }
  return (
    inviteEmailAllowed(input, candidate.email) ||
    (typeof candidate.email === "string" && (await approved(candidate.email)))
  );
}

/** OAuth callbacks use the same production invite gate as every other protected session. */
export function oauthCallbackUserAllowed(input: SurfaceInput, user: unknown): boolean {
  return !isProductionRequest(input) || verifiedInviteUserAllowed(input, user);
}

export function surfaceFor(input: SurfaceInput): Surface {
  if (input.override === "coming-soon") {
    return "coming-soon";
  }
  if (isProductionRequest(input)) {
    return inviteBetaEnabled(input) ? "app" : "coming-soon";
  }
  return "app";
}

export function paymentSurfaceFor(input: SurfaceInput): PaymentSurface {
  return inviteBetaEnabled(input) ? "invite-beta" : surfaceFor(input);
}

/** Pages of the coming-soon set (DESIGN.md screen map: 01, 02, 03, 04, 08, 23, 24). */
export const COMING_SOON_PAGES = [
  "/",
  "/terms",
  "/privacy",
  "/cookies",
  "/waiting",
  "/plans",
  "/checkout",
] as const;

/** Server routes the coming-soon set calls, plus the two payment webhooks. */
export const COMING_SOON_API = [
  "/api/waitlist",
  "/api/waitlist/note",
  "/api/checkout/crypto",
  "/api/checkout/card",
  "/api/checkout/status",
  "/api/webhooks/nowpayments",
  "/api/webhooks/whop",
] as const;

function normalise(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function isNoirPage(pathname: string): boolean {
  return (COMING_SOON_PAGES as readonly string[]).includes(normalise(pathname));
}

/** Deny by default: only an exact match from the two lists above is let through. */
export function comingSoonAllows(pathname: string): boolean {
  const path = normalise(pathname);
  return (
    (COMING_SOON_PAGES as readonly string[]).includes(path) ||
    (COMING_SOON_API as readonly string[]).includes(path)
  );
}

/**
 * Paid plans stay closed on the coming-soon surface until the owner opens them
 * (OMNI_PAYMENTS_LIVE=true on Vercel Production). Previews may take test payments.
 */
export function paymentsOpen(surface: PaymentSurface, liveFlag: string | undefined): boolean {
  if (surface === "invite-beta") {
    return false;
  }
  if (surface === "app") {
    return true;
  }
  return liveFlag === "true";
}
