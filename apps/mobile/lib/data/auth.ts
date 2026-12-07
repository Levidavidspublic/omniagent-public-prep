import { isEmailAddress, normalizeOtp, optionalFullName } from '@app/backend';
import {
  clearStoredSession,
  createMobileClient,
  readStoredAccessToken,
  storeSession,
} from './client';
import { type DataError, type DataResult, ensureOwnProfile } from './users';

export async function sendSignInCode(
  email: string
): Promise<DataResult<{ sent: true }>> {
  if (!isEmailAddress(email)) {
    return { ok: false, error: 'invalid' };
  }
  const client = createMobileClient();
  if (!client) {
    return { ok: false, error: 'not_configured' };
  }
  const result = await client.auth.signInWithOtp({ email: email.trim() });
  if (result.error) {
    return { ok: false, error: 'unavailable' };
  }
  return { ok: true, data: { sent: true } };
}

export async function verifySignInCode(
  input: { email: string; code: string; fullName?: string },
  isCurrent: () => boolean = () => true
): Promise<DataResult<{ signedIn: true }>> {
  if (!isEmailAddress(input.email)) {
    return { ok: false, error: 'invalid' };
  }
  const code = normalizeOtp(input.code);
  const name = optionalFullName(input.fullName);
  if (!code || name === 'invalid') {
    return { ok: false, error: 'invalid' };
  }
  const client = createMobileClient();
  if (!client) {
    return { ok: false, error: 'not_configured' };
  }
  const result = await client.auth.verifyOtp({
    email: input.email.trim(),
    otp: code,
    ...(name ? { name } : {}),
  });
  const accessToken = result.data?.accessToken;
  if (result.error || !accessToken) {
    return { ok: false, error: 'forbidden' };
  }
  if (!isCurrent()) {
    return { ok: false, error: 'unavailable' };
  }
  await storeSession({
    accessToken,
    refreshToken: result.data?.refreshToken,
  });
  const profile = await ensureOwnProfile(name ?? undefined);
  if (!profile.ok) {
    if (profile.error !== 'unavailable') {
      await clearStoredSession();
    }
    return profile;
  }
  return { ok: true, data: { signedIn: true } };
}

export async function signOutEverywhere(): Promise<void> {
  const token = await readStoredAccessToken();
  const client = createMobileClient(token);
  try {
    await client?.auth.signOut();
  } catch {
    // Local storage is the session the app will trust after this.
  }
  await clearStoredSession();
}

export type { DataError };
