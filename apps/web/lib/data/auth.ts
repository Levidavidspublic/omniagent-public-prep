"use server";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { emailBucket, isEmailAddress, normalizeOtp, optionalFullName } from "@app/backend";
import { cookies, headers } from "next/headers";
import { guardInviteEmail, serverSurfaceInput } from "@/lib/noir/surface";
import { adminClient, authActions, clearSessionCookies, requireConfig } from "./client";
import { insforgeGoogleOAuthRedirect, OAUTH_VERIFIER_COOKIE } from "./config";
import { type DataResult, ensureOwnProfile } from "./users";
import { waitlistEmailApproved } from "./waitlist";

async function inviteGate<T>(
  email: string,
  admitted: () => Promise<T>
): Promise<T | "invite_only"> {
  return guardInviteEmail(
    serverSurfaceInput((await headers()).get("host")),
    email,
    admitted,
    waitlistEmailApproved
  );
}

async function allow(
  action: "otp-send" | "otp-verify",
  email: string
): Promise<boolean | "unavailable" | "not_configured"> {
  const client = adminClient();
  const secret = process.env.INSFORGE_API_KEY?.trim();
  // Vercel overwrites this header at its ingress. Other hosts must add an
  // equivalently trusted requester identity before OTP can be enabled.
  const trustedProxy = process.env.VERCEL === "1";
  if (!client || !secret || !trustedProxy) {
    return "not_configured";
  }
  const forwardedFor = (await headers()).get("x-vercel-forwarded-for")?.trim() ?? "";
  if (!isIP(forwardedFor)) {
    return "unavailable";
  }
  const requester = createHmac("sha256", secret).update(forwardedFor).digest("hex");
  const buckets = [`${action}:${requester}`, emailBucket(action, email)];
  try {
    for (const bucket of buckets) {
      const result = await client.database.rpc("consume_rate_limit", { bucket, action });
      if (result.error) {
        return "unavailable";
      }
      if (result.data === false) {
        return false;
      }
      if (result.data !== true) {
        return "unavailable";
      }
    }
    return true;
  } catch {
    return "unavailable";
  }
}

export async function beginGoogleSignIn(): Promise<DataResult<{ url: string }>> {
  const redirectTo = insforgeGoogleOAuthRedirect();
  const config = requireConfig();
  if (!redirectTo || !config) {
    return { ok: false, error: "not_configured" };
  }
  try {
    const actions = await authActions(config);
    const result = await actions.signInWithOAuth("google", {
      redirectTo,
      skipBrowserRedirect: true,
    });
    if (result.error || !result.data.url || !result.data.codeVerifier) {
      return { ok: false, error: "unavailable" };
    }
    (await cookies()).set(OAUTH_VERIFIER_COOKIE, result.data.codeVerifier, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/api/insforge/oauth/callback",
      maxAge: 600,
    });
    return { ok: true, data: { url: result.data.url } };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

async function sendAdmittedSignInCode(email: string): Promise<DataResult<{ sent: true }>> {
  const decision = await allow("otp-send", email);
  if (decision === "not_configured" || decision === "unavailable") {
    return { ok: false, error: decision };
  }
  if (!decision) {
    return { ok: false, error: "rate_limited" };
  }
  const config = requireConfig();
  if (!config) {
    return { ok: false, error: "not_configured" };
  }
  try {
    const actions = await authActions(config);
    const result = await actions.signInWithOtp({ email: email.trim() });
    if (result.error) {
      return { ok: false, error: "unavailable" };
    }
    return { ok: true, data: { sent: true } };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

export async function sendSignInCode(email: string): Promise<DataResult<{ sent: true }>> {
  if (!isEmailAddress(email)) {
    return { ok: false, error: "invalid" };
  }
  const result = await inviteGate(email, () => sendAdmittedSignInCode(email));
  return result === "invite_only" ? { ok: false, error: "invite_only" } : result;
}

async function verifyAdmittedSignInCode(
  input: {
    email: string;
    code: string;
    fullName?: string;
  },
  code: string,
  name: string | undefined
): Promise<DataResult<{ signedIn: true }>> {
  const decision = await allow("otp-verify", input.email);
  if (decision === "not_configured" || decision === "unavailable") {
    return { ok: false, error: decision };
  }
  if (!decision) {
    return { ok: false, error: "rate_limited" };
  }
  const config = requireConfig();
  if (!config) {
    return { ok: false, error: "not_configured" };
  }
  try {
    const actions = await authActions(config);
    const result = await actions.verifyOtp({
      email: input.email.trim(),
      otp: code,
      ...(name ? { name } : {}),
    });
    if (result.error) {
      return { ok: false, error: "forbidden" };
    }
    const profile = await ensureOwnProfile(name);
    if (!profile.ok) {
      if (profile.error !== "unavailable") {
        await clearSessionCookies();
      }
      return profile;
    }
    return { ok: true, data: { signedIn: true } };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

export async function verifySignInCode(input: {
  email: string;
  code: string;
  fullName?: string;
}): Promise<DataResult<{ signedIn: true }>> {
  if (!isEmailAddress(input.email)) {
    return { ok: false, error: "invalid" };
  }
  const code = normalizeOtp(input.code);
  const name = optionalFullName(input.fullName);
  if (!code || name === "invalid") {
    return { ok: false, error: "invalid" };
  }
  const result = await inviteGate(input.email, () =>
    verifyAdmittedSignInCode(input, code, name ?? undefined)
  );
  return result === "invite_only" ? { ok: false, error: "invite_only" } : result;
}

export async function signOutEverywhere(): Promise<DataResult<{ signedOut: true }>> {
  const config = requireConfig();
  let remoteFailed = !config;
  let cookieClearFailed = false;
  try {
    if (config) {
      let requestFailed = false;
      const observedFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
        try {
          const response = await fetch(input, init);
          if (!response.ok) {
            requestFailed = true;
          }
          return response;
        } catch (error) {
          requestFailed = true;
          throw error;
        }
      }) as typeof fetch;
      const actions = await authActions(config, observedFetch);
      const result = await actions.signOut();
      remoteFailed = requestFailed || Boolean(result.error);
    }
  } catch {
    remoteFailed = true;
  }
  try {
    await clearSessionCookies();
  } catch {
    cookieClearFailed = true;
  }
  if (remoteFailed || cookieClearFailed) {
    return { ok: false, error: config ? "unavailable" : "not_configured" };
  }
  return { ok: true, data: { signedOut: true } };
}
