export type InsforgePublicConfig = {
  baseUrl: string;
  anonKey: string;
};

export const OAUTH_VERIFIER_COOKIE = "insforge_oauth_verifier";

export function insforgeGoogleOAuthRedirect(
  env: Record<string, string | undefined> = process.env
): string | null {
  if (env.NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED !== "true") {
    return null;
  }
  const value = env.INSFORGE_OAUTH_REDIRECT_URL?.trim();
  if (!value) {
    return null;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && parsed.pathname === "/api/insforge/oauth/callback"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function insforgePublicConfig(
  env: Record<string, string | undefined> = process.env
): InsforgePublicConfig | null {
  const baseUrl = env.NEXT_PUBLIC_INSFORGE_URL?.trim();
  const anonKey = env.NEXT_PUBLIC_INSFORGE_ANON_KEY?.trim();
  if (!baseUrl || !anonKey) {
    return null;
  }
  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    return null;
  }
  const loopbackHost =
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "[::1]";
  const isDevelopmentLoopback = env.NODE_ENV === "development" && loopbackHost;
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isDevelopmentLoopback)) {
    return null;
  }
  return { baseUrl, anonKey };
}
