import { adminClient } from "./client";

const POSITIVE_TTL_MS = 60_000;
const approvedUntil = new Map<string, number>();

function normalizedEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Server-only approval lookup. Errors and missing admin configuration fail closed. */
export async function waitlistEmailApproved(email: string): Promise<boolean> {
  const normalized = normalizedEmail(email);
  const now = Date.now();
  if ((approvedUntil.get(normalized) ?? 0) > now) {
    return true;
  }
  const client = adminClient();
  if (!client) {
    return false;
  }
  try {
    const result = await client.database.rpc("waitlist_email_approved", { p_email: normalized });
    if (result.error || result.data !== true) {
      return false;
    }
    approvedUntil.set(normalized, now + POSITIVE_TTL_MS);
    return true;
  } catch {
    return false;
  }
}

/** Public signup write performed with the server key; duplicate addresses are successful. */
export async function joinInsforgeWaitlist(email: string, source: string): Promise<void> {
  const client = adminClient();
  if (!client) {
    throw new Error("InsForge is not configured");
  }
  const result = await client.database.from("waitlist_signups").insert({ email, source });
  if (result.error && result.error.code !== "23505") {
    throw new Error("InsForge waitlist write failed");
  }
}
