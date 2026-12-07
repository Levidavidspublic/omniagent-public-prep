"use server";

import {
  assertCanListActive,
  assertCanReadUser,
  assertCanSetUserType,
  assertCanUpdateProfile,
  deletionMessage,
  optionalFullName,
  profileFromRow,
  type Profile,
  type ProfilesRow,
} from "@app/backend";
import { requireConfig, serverClient } from "./client";
import { sessionErrorKind } from "./session";
import { headers } from "next/headers";
import { protectedSessionAllowed, serverSurfaceInput } from "@/lib/noir/surface";
import { waitlistEmailApproved } from "./waitlist";

export type DataError =
  | "not_configured"
  | "not_authenticated"
  | "forbidden"
  | "invalid"
  | "rate_limited"
  | "invite_only"
  | "unavailable";

export type DataResult<T> = { ok: true; data: T } | { ok: false; error: DataError };

const PROFILE_COLUMNS =
  "id, email, email_verified, full_name, role, user_type, is_active, created_at, updated_at";

type SessionUser = {
  id?: string;
  email?: string | null;
  emailVerified?: boolean | null;
  email_verified?: boolean | null;
};

function fail(error: DataError): DataResult<never> {
  return { ok: false, error };
}

function isRow(value: unknown): value is ProfilesRow {
  if (!value || typeof value !== "object") {
    return false;
  }
  const row = value as ProfilesRow;
  return (
    typeof row.id === "string" &&
    typeof row.email === "string" &&
    (row.role === "admin" || row.role === "user") &&
    (row.user_type === "free" || row.user_type === "paid") &&
    typeof row.is_active === "boolean"
  );
}

async function currentUser(): Promise<
  { config: NonNullable<ReturnType<typeof requireConfig>>; user: SessionUser } | DataError
> {
  const config = requireConfig();
  if (!config) {
    return "not_configured";
  }
  try {
    const client = await serverClient(config);
    const session = await client.auth.getCurrentUser();
    if (session.error) {
      return sessionErrorKind(session.error);
    }
    if (!session.data?.user?.id) {
      return "not_authenticated";
    }
    const invite = serverSurfaceInput((await headers()).get("host"));
    if (!(await protectedSessionAllowed(invite, session.data.user, waitlistEmailApproved))) {
      return "forbidden";
    }
    return { config, user: session.data.user };
  } catch {
    return "unavailable";
  }
}

async function ownProfile(config: NonNullable<ReturnType<typeof requireConfig>>, id: string) {
  const client = await serverClient(config);
  const result = await client.database
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (result.error) {
    return fail("unavailable");
  }
  if (!isRow(result.data)) {
    return { ok: true as const, data: null };
  }
  return { ok: true as const, data: profileFromRow(result.data) };
}

export async function loadCurrentProfile(): Promise<
  DataResult<Profile | null> & { signedIn?: boolean }
> {
  const session = await currentUser();
  if (typeof session === "string") {
    if (session === "not_authenticated" || session === "not_configured") {
      return { ok: true, data: null, signedIn: false };
    }
    return fail(session);
  }
  const profile = await ownProfile(session.config, session.user.id ?? "");
  if (!profile.ok) {
    return profile;
  }
  return { ok: true, data: profile.data, signedIn: true };
}

export async function ensureOwnProfile(fullName?: string): Promise<DataResult<Profile>> {
  const name = optionalFullName(fullName);
  if (name === "invalid") {
    return fail("invalid");
  }
  const session = await currentUser();
  if (typeof session === "string") {
    return fail(session);
  }
  const id = session.user.id;
  const email = session.user.email?.trim() ?? "";
  if (!id || !email) {
    return fail("not_authenticated");
  }
  const existing = await ownProfile(session.config, id);
  if (!existing.ok) {
    return existing;
  }
  if (existing.data) {
    return { ok: true, data: existing.data };
  }
  const client = await serverClient(session.config);
  const inserted = await client.database
    .from("profiles")
    .insert([
      {
        id,
        full_name: name,
        role: "user",
        user_type: "free",
        is_active: true,
      },
    ])
    .select(PROFILE_COLUMNS)
    .maybeSingle();
  if (inserted.error || !isRow(inserted.data)) {
    return fail("unavailable");
  }
  const profile = profileFromRow(inserted.data);
  if (profile.role !== "user" || profile.userType !== "free") {
    return fail("unavailable");
  }
  return { ok: true, data: profile };
}

export async function getById(userId: string): Promise<DataResult<Profile | null>> {
  const session = await currentUser();
  if (typeof session === "string") {
    return fail(session);
  }
  const own = await ownProfile(session.config, session.user.id ?? "");
  if (!own.ok || !own.data) {
    return fail("not_authenticated");
  }
  const access = assertCanReadUser({ id: own.data.id, role: own.data.role }, userId);
  if (access !== "ok") {
    return fail(access);
  }
  if (userId === own.data.id) {
    return { ok: true, data: own.data };
  }
  const client = await serverClient(session.config);
  const result = await client.database
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();
  if (result.error) {
    return fail("unavailable");
  }
  return { ok: true, data: isRow(result.data) ? profileFromRow(result.data) : null };
}

export async function listActive(): Promise<DataResult<Profile[]>> {
  const session = await currentUser();
  if (typeof session === "string") {
    return fail(session);
  }
  const own = await ownProfile(session.config, session.user.id ?? "");
  if (!own.ok || !own.data) {
    return fail("not_authenticated");
  }
  const access = assertCanListActive({ id: own.data.id, role: own.data.role });
  if (access !== "ok") {
    return fail(access);
  }
  const client = await serverClient(session.config);
  const result = await client.database
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(200);
  if (result.error || !Array.isArray(result.data)) {
    return fail("unavailable");
  }
  return {
    ok: true,
    data: result.data.filter(isRow).map(profileFromRow),
  };
}

export async function updateProfile(input: {
  userId: string;
  fullName: string;
}): Promise<DataResult<Profile>> {
  const session = await currentUser();
  if (typeof session === "string") {
    return fail(session);
  }
  const own = await ownProfile(session.config, session.user.id ?? "");
  if (!own.ok || !own.data) {
    return fail("not_authenticated");
  }
  const access = assertCanUpdateProfile(
    { id: own.data.id, role: own.data.role },
    input.userId,
    input.fullName
  );
  if (!access.ok) {
    return fail(access.error);
  }
  const client = await serverClient(session.config);
  const result = await client.database
    .from("profiles")
    .update({ full_name: access.fullName })
    .eq("id", own.data.id)
    .select(PROFILE_COLUMNS)
    .maybeSingle();
  if (result.error || !isRow(result.data)) {
    return fail("unavailable");
  }
  return { ok: true, data: profileFromRow(result.data) };
}

export async function updateUserType(): Promise<DataResult<never>> {
  const session = await currentUser();
  if (typeof session === "string") {
    return fail(session);
  }
  const own = await ownProfile(session.config, session.user.id ?? "");
  if (!own.ok || !own.data) {
    return fail("not_authenticated");
  }
  return fail(assertCanSetUserType({ id: own.data.id, role: own.data.role }));
}

async function deleteAuthUser(
  id: string
): Promise<{ ok: true; deleted: boolean } | { ok: false; error: "not_configured" | "unavailable" }> {
  const baseUrl = process.env.INSFORGE_BACKEND_URL?.trim();
  const apiKey = process.env.INSFORGE_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    return { ok: false, error: "not_configured" };
  }
  try {
    const parsed = new URL(baseUrl);
    if (parsed.protocol !== "https:" || parsed.origin !== baseUrl || parsed.username || parsed.password) {
      return { ok: false, error: "not_configured" };
    }
    const response = await fetch(new URL("/api/auth/users", parsed.origin), {
      method: "DELETE",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ userIds: [id] }),
      redirect: "error",
    });
    if (!response.ok) {
      return { ok: false, error: "unavailable" };
    }
    const body: unknown = await response.json();
    const deletedCount =
      body && typeof body === "object" && "deletedCount" in body
        ? (body as { deletedCount?: unknown }).deletedCount
        : undefined;
    if (!Number.isInteger(deletedCount) || (deletedCount !== 0 && deletedCount !== 1)) {
      return { ok: false, error: "unavailable" };
    }
    return { ok: true, deleted: deletedCount === 1 };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

export async function deleteMyAccount(): Promise<
  DataResult<{ alreadyDeleted: boolean; message: string }>
> {
  const session = await currentUser();
  if (typeof session === "string") {
    return fail(session);
  }
  const id = session.user.id ?? "";
  if (!id) {
    return fail("not_authenticated");
  }
  const removed = await deleteAuthUser(id);
  if (!removed.ok) {
    return fail(removed.error);
  }
  const alreadyDeleted = !removed.deleted;
  return { ok: true, data: { alreadyDeleted, message: deletionMessage(alreadyDeleted) } };
}
