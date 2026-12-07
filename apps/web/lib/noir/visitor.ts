import { cookies } from "next/headers";
import { newToken, tokenLooksValid, visitorHash } from "@/lib/noir/ids";

// One first-party cookie ties a browser to its waitlist entry and its orders.
// It holds a random token; the database only ever sees the token's hash.
export const VISITOR_COOKIE = "oa_visitor";
const MAX_AGE = 60 * 60 * 24 * 180;

/** Hash of this browser's visitor token, or null when it has none yet. */
export async function currentVisitor(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(VISITOR_COOKIE)?.value;
  return tokenLooksValid(token) ? visitorHash(token) : null;
}

/** Route handlers only: returns the visitor hash, creating the cookie when needed. */
export async function ensureVisitor(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(VISITOR_COOKIE)?.value;
  if (tokenLooksValid(existing)) {
    return visitorHash(existing);
  }
  const token = newToken();
  jar.set(VISITOR_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return visitorHash(token);
}
