import { type DataBackend, parseDataBackend } from "../firebase/paths.ts";

export type ShellUser = {
  email?: string | null;
  fullName?: string | null;
  userType?: "free" | "paid" | null;
};

export function shellBackend(raw: string | undefined): DataBackend {
  return parseDataBackend(raw);
}

export function shellDisplayName(user: ShellUser | null | undefined): string {
  const name = user?.fullName?.trim();
  if (name) {
    return name;
  }
  const local = user?.email?.split("@")[0]?.trim();
  if (local) {
    return local;
  }
  return "משתמש";
}

export function shellIsPaid(userType: string | null | undefined): boolean {
  return userType === "paid";
}

export function shellMockUpgradeAllowed(_backend: DataBackend): boolean {
  return false;
}

export function shellMountsInsforgeClient(backend: DataBackend): boolean {
  return backend === "insforge";
}

export function shellRequiresSession(backend: DataBackend): boolean {
  return shellMountsInsforgeClient(backend);
}

export function shellModalShowsPasswordForm(_backend: DataBackend): boolean {
  return false;
}

export function shellModalShowsOtpForm(backend: DataBackend): boolean {
  return backend === "insforge";
}

export function shellSignInPath(backend: DataBackend): "/firebase" | "/sign-in" {
  switch (backend) {
    case "firebase":
      return "/firebase";
    case "insforge":
      return "/sign-in";
    default: {
      const unreachable: never = backend;
      return unreachable;
    }
  }
}

export function shellRouteIsPublic(pathname: string): boolean {
  if (pathname === "/" || pathname === "/sign-in" || pathname === "/sign-up") {
    return true;
  }
  if (pathname === "/firebase" || pathname.startsWith("/firebase/")) {
    return true;
  }
  if (pathname === "/api/firebase" || pathname.startsWith("/api/firebase/")) {
    return true;
  }
  if (pathname === "/api/insforge" || pathname.startsWith("/api/insforge/")) {
    return true;
  }
  return false;
}

export function shellSafeRefreshNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  let parsed: URL;
  try {
    parsed = new URL(raw, "https://refresh.invalid");
  } catch {
    return "/";
  }
  if (parsed.origin !== "https://refresh.invalid" || parsed.pathname.startsWith("//")) {
    return "/";
  }
  let decodedPathname: string;
  try {
    decodedPathname = decodeURIComponent(parsed.pathname);
  } catch {
    return "/";
  }
  if (
    decodedPathname.includes("\\") ||
    Array.from(decodedPathname).some((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      return codePoint <= 31 || codePoint === 127;
    })
  ) {
    return "/";
  }
  if (
    parsed.pathname === "/api/insforge/refresh" ||
    parsed.pathname.startsWith("/api/insforge/refresh/")
  ) {
    return "/";
  }
  return `${parsed.pathname}${parsed.search}`;
}

export function shellAccountView<T>(
  userUid: string | null,
  stored: { uid: string | null; ready: boolean; profile: T | null }
): { profileReady: boolean; profile: T | null } {
  if (!userUid) {
    return { profileReady: true, profile: null };
  }
  if (stored.uid !== userUid || !stored.ready) {
    return { profileReady: false, profile: null };
  }
  return { profileReady: true, profile: stored.profile };
}
