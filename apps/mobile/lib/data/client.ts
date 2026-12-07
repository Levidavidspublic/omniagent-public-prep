import { SESSION_COOKIE_NAMES } from '@app/backend';
import { createClient, type InsForgeClient } from '@insforge/sdk';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const ACCESS_TOKEN_KEY = 'insforge_access_token';
export const REFRESH_TOKEN_KEY = 'insforge_refresh_token';

export function insforgePublicConfig(): {
  baseUrl: string;
  anonKey: string;
} | null {
  const baseUrl = process.env.EXPO_PUBLIC_INSFORGE_URL?.trim();
  const anonKey = process.env.EXPO_PUBLIC_INSFORGE_ANON_KEY?.trim();
  if (!baseUrl || !anonKey) {
    return null;
  }
  return { baseUrl, anonKey };
}

export function createMobileClient(
  accessToken?: string | null
): InsForgeClient | null {
  const config = insforgePublicConfig();
  if (!config) {
    return null;
  }
  return createClient({
    ...config,
    accessToken: accessToken || undefined,
    isServerMode: true,
  });
}

function browserStore(): Storage | null {
  if (typeof localStorage === 'undefined') {
    return null;
  }
  return localStorage;
}

async function readItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return browserStore()?.getItem(key) ?? null;
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    browserStore()?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      browserStore()?.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  } catch {
    // Missing keys are already clear.
  }
}

export async function readStoredAccessToken(): Promise<string | null> {
  return readItem(ACCESS_TOKEN_KEY);
}

export async function storeSession(tokens: {
  accessToken: string;
  refreshToken?: string | null;
}): Promise<void> {
  await writeItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  if (tokens.refreshToken) {
    await writeItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}

export type RefreshSessionResult =
  | { status: 'refreshed'; accessToken: string }
  | { status: 'rejected' }
  | { status: 'unavailable' };

function refreshErrorIsUnavailable(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const value = error as { statusCode?: unknown; error?: unknown };
  return (
    value.error === 'REQUEST_TIMEOUT' ||
    value.error === 'NETWORK_ERROR' ||
    value.error === 'UNEXPECTED_ERROR' ||
    value.error === 'PARSE_ERROR' ||
    (typeof value.statusCode === 'number' &&
      (value.statusCode === 0 ||
        value.statusCode === 408 ||
        value.statusCode >= 500))
  );
}

export async function refreshStoredSession(): Promise<RefreshSessionResult> {
  const refreshToken = await readItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) {
    return { status: 'rejected' };
  }
  const client = createMobileClient();
  if (!client) {
    return { status: 'unavailable' };
  }
  let result: Awaited<ReturnType<typeof client.auth.refreshSession>>;
  try {
    result = await client.auth.refreshSession({ refreshToken });
  } catch {
    return { status: 'unavailable' };
  }
  const accessToken = result.data?.accessToken;
  if (result.error || !accessToken) {
    return {
      status: refreshErrorIsUnavailable(result.error)
        ? 'unavailable'
        : 'rejected',
    };
  }
  await storeSession({
    accessToken,
    refreshToken: result.data?.refreshToken ?? refreshToken,
  });
  return { status: 'refreshed', accessToken };
}

export async function clearStoredSession(): Promise<void> {
  await Promise.all(SESSION_COOKIE_NAMES.map((key) => deleteItem(key)));
}
