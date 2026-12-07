import { SESSION_COOKIE_NAMES } from "@app/backend";
import { createAdminClient, createClient } from "@insforge/sdk";
import {
  clearAuthCookies,
  createAuthActions,
  createServerClient,
  type CookieOptions,
} from "@insforge/sdk/ssr";
import { cookies } from "next/headers";
import type { FetchLike, ProfileClient } from "@/lib/insforge/whoami";
import { insforgePublicConfig, type InsforgePublicConfig } from "./config";

type CookieJar = {
  get: (name: string) => { value?: string } | undefined;
  set: (name: string, value: string, options?: CookieOptions) => void;
  delete: (name: string) => void;
};

function adaptCookies(store: Awaited<ReturnType<typeof cookies>>): CookieJar {
  return {
    get(name) {
      const found = store.get(name);
      return found ? { value: found.value } : undefined;
    },
    set(name, value, options) {
      store.set(name, value, options);
    },
    delete(name) {
      store.delete(name);
    },
  };
}

export async function cookieJar(): Promise<CookieJar> {
  return adaptCookies(await cookies());
}

export async function authActions(config: InsforgePublicConfig, requestFetch?: typeof fetch) {
  return createAuthActions({
    ...config,
    cookies: await cookieJar(),
    ...(requestFetch ? { fetch: requestFetch } : {}),
  });
}

export async function serverClient(config: InsforgePublicConfig) {
  return createServerClient({
    ...config,
    cookies: await cookieJar(),
  });
}

export async function anonClient(config: InsforgePublicConfig) {
  return createClient({
    baseUrl: config.baseUrl,
    anonKey: config.anonKey,
    isServerMode: true,
  });
}

/** Server key only. The anon key cannot call the rate-limit function. */
export function adminClient() {
  const baseUrl = process.env.INSFORGE_BACKEND_URL?.trim();
  const apiKey = process.env.INSFORGE_API_KEY?.trim();
  if (!baseUrl || !apiKey) {
    return null;
  }
  try {
    const parsed = new URL(baseUrl);
    if (parsed.protocol !== "https:" || parsed.origin !== baseUrl || parsed.username || parsed.password) {
      return null;
    }
  } catch {
    return null;
  }
  return createAdminClient({ baseUrl, apiKey });
}

export async function clearSessionCookies(): Promise<void> {
  const jar = await cookieJar();
  clearAuthCookies(jar);
  for (const name of SESSION_COOKIE_NAMES) {
    jar.delete(name);
  }
}

export function requireConfig(): InsforgePublicConfig | null {
  return insforgePublicConfig();
}

export function createWhoamiClient(config: {
  baseUrl: string;
  accessToken: string;
  isServerMode: true;
  fetch: FetchLike;
}): ProfileClient {
  const sdk = createClient({
    baseUrl: config.baseUrl,
    accessToken: config.accessToken,
    isServerMode: true,
    fetch: config.fetch as typeof fetch,
  });
  return {
    auth: sdk.auth,
    database: {
      from(table) {
        return {
          select(columns) {
            return {
              eq(column, value) {
                return {
                  maybeSingle: () =>
                    sdk.database.from(table).select(columns).eq(column, value).maybeSingle(),
                };
              },
            };
          },
        };
      },
    },
  };
}
