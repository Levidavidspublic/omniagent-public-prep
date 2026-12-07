export const PREVIEW_PROJECT_ID = "omniagent-preview-20261106";

export const PROFILE_FIELDS = [
  "email",
  "emailVerified",
  "fullName",
  "role",
  "userType",
  "isActive",
  "createdAt",
  "updatedAt",
] as const;

export type DataBackend = "insforge" | "firebase";
export type MagicLinkSender = "firebase" | "resend";

const PREVIEW_VERCEL_HOST =
  /^omniagent(?:-git-[a-z0-9-]+|-[a-z0-9-]+)?-amit-levins-projects\.vercel\.app$/;

export function parseDataBackend(raw: string | undefined): DataBackend {
  if (raw === "firebase") {
    return "firebase";
  }
  return "insforge";
}

export function userProfilePath(uid: string): string {
  return `users/${uid}`;
}

export function conversationsPath(uid: string): string {
  return `users/${uid}/conversations`;
}

export function messagesPath(uid: string, conversationId: string): string {
  return `users/${uid}/conversations/${conversationId}/messages`;
}

export function conversationTitle(body: string): string {
  const compact = body.trim().replace(/\s+/g, " ");
  return compact.slice(0, 40);
}

export function userMessageBody(raw: string): string | null {
  const body = raw.trim();
  if (body.length < 1 || body.length > 4000) {
    return null;
  }
  return body;
}

export function magicLinkSender(env: {
  resendKeySet: boolean;
  resendFromSet: boolean;
}): MagicLinkSender {
  if (env.resendKeySet && env.resendFromSet) {
    return "resend";
  }
  return "firebase";
}

export function isPreviewHost(hostname: string): boolean {
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return true;
  }
  if (
    hostname === "omniagent-preview-20261106.firebaseapp.com" ||
    hostname === "omniagent-preview-20261106.web.app"
  ) {
    return true;
  }
  return PREVIEW_VERCEL_HOST.test(hostname);
}

export function magicLinkContinueUrl(origin: string): string | null {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return null;
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !local) {
    return null;
  }
  if (local && url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }
  if (!isPreviewHost(url.hostname)) {
    return null;
  }
  url.pathname = "/firebase/finish";
  url.search = "";
  url.hash = "";
  return url.toString();
}

export function isEmailAddress(raw: string): boolean {
  const email = raw.trim();
  if (email.length < 3 || email.length > 320) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
