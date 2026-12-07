// Pure helpers for the coming-soon data: e-mail normalising, hashing and tokens.
// No framework imports, so `node --test` can run the tests beside this file.

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/** Lower-cased, trimmed address, or null when it is not a plausible e-mail. */
export function normaliseEmail(raw: unknown): string | null {
  if (typeof raw !== "string") {
    return null;
  }
  const email = raw.trim().toLowerCase();
  if (email.length < 3 || email.length > 320) {
    return null;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return null;
  }
  return email;
}

/** Document id of a waitlist entry: one entry per address, without storing the address in the path. */
export function waitlistId(email: string): string {
  return sha256Hex(`waitlist:${email}`);
}

/** A bearer token for the visitor cookie. Only its hash is ever stored. */
export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export function tokenLooksValid(raw: string | null | undefined): raw is string {
  return typeof raw === "string" && /^[A-Za-z0-9_-]{43}$/.test(raw);
}

export function visitorHash(token: string): string {
  return sha256Hex(`visitor:${token}`);
}

/** Order ids are ours, random, and safe to show in a URL. */
export function newOrderId(): string {
  return `oa_${randomBytes(12).toString("hex")}`;
}

export function orderIdLooksValid(raw: unknown): raw is string {
  return typeof raw === "string" && /^oa_[a-f0-9]{24}$/.test(raw);
}

export function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) {
    return false;
  }
  try {
    return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

/** Free text from a visitor: one line, trimmed, capped. */
export function cleanNote(raw: unknown, max: number): string | null {
  if (typeof raw !== "string") {
    return null;
  }
  const text = raw.replace(/\s+/g, " ").trim();
  return text.slice(0, max);
}
