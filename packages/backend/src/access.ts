import type { ProfilesRow } from "./database.types";

export type ProfileRole = ProfilesRow["role"];
export type ProfileUserType = ProfilesRow["user_type"];

export type Profile = {
  id: string;
  email: string;
  emailVerified: boolean;
  fullName: string | null;
  role: ProfileRole;
  userType: ProfileUserType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Actor = {
  id: string;
  role: ProfileRole;
};

export type AccessError = "not_authenticated" | "forbidden" | "invalid";

export function profileFromRow(row: ProfilesRow): Profile {
  return {
    id: row.id,
    email: row.email,
    emailVerified: row.email_verified,
    fullName: row.full_name,
    role: row.role,
    userType: row.user_type,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function isEmailAddress(raw: string): boolean {
  const email = raw.trim();
  if (email.length < 3 || email.length > 320) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function normalizeOtp(raw: string): string | null {
  const code = raw.trim();
  if (!/^[0-9]{6}$/.test(code)) {
    return null;
  }
  return code;
}

export function optionalFullName(raw: string | undefined): string | null | "invalid" {
  if (raw === undefined) {
    return null;
  }
  const name = raw.trim();
  if (name.length === 0) {
    return null;
  }
  if (name.length > 80) {
    return "invalid";
  }
  return name;
}

export function emailBucket(kind: "otp-send" | "otp-verify", email: string): string {
  const input = `${kind}:${email.trim().toLowerCase()}`;
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `${kind}:${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

export function assertCanReadUser(
  actor: Actor | null,
  userId: string
): "ok" | AccessError {
  if (!actor) {
    return "not_authenticated";
  }
  if (actor.role === "admin" || actor.id === userId) {
    return "ok";
  }
  return "forbidden";
}

export function assertCanListActive(actor: Actor | null): "ok" | AccessError {
  if (!actor) {
    return "not_authenticated";
  }
  if (actor.role !== "admin") {
    return "forbidden";
  }
  return "ok";
}

export function assertCanRemove(actor: Actor | null, userId: string): "ok" | AccessError {
  return assertCanReadUser(actor, userId);
}

export function assertCanUpdateProfile(
  actor: Actor | null,
  userId: string,
  fullName: string
): { ok: true; fullName: string } | { ok: false; error: AccessError } {
  if (!actor) {
    return { ok: false, error: "not_authenticated" };
  }
  if (actor.id !== userId) {
    return { ok: false, error: "forbidden" };
  }
  const name = optionalFullName(fullName);
  if (name === "invalid" || name === null) {
    return { ok: false, error: "invalid" };
  }
  return { ok: true, fullName: name };
}

/** A signed-in client cannot change user_type. Paid is never a self-grant. */
export function assertCanSetUserType(actor: Actor | null): AccessError {
  if (!actor) {
    return "not_authenticated";
  }
  return "forbidden";
}

export const OTP_SEND_LIMIT = 5;
export const OTP_SEND_WINDOW_SECONDS = 60 * 60;
export const OTP_VERIFY_LIMIT = 8;
export const OTP_VERIFY_WINDOW_SECONDS = 15 * 60;

export const SESSION_COOKIE_NAMES = [
  "insforge_access_token",
  "insforge_refresh_token",
  "insforge_csrf_token",
] as const;

export function deletionMessage(alreadyDeleted: boolean): string {
  return alreadyDeleted ? "החשבון כבר נמחק" : "החשבון נמחק";
}
