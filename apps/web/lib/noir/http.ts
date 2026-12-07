import { sha256Hex } from "@/lib/noir/ids";

/** A browser form or fetch from another site is refused; tools without an Origin header pass. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Rate-limit key for the caller. Only a hash of the address is kept, and only for the window. */
export function callerKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const address = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return `${scope}_${sha256Hex(`${scope}:${address}`).slice(0, 32)}`;
}

export function wantsJson(request: Request): boolean {
  return (request.headers.get("content-type") ?? "").includes("application/json");
}

/** Reads `field` from a JSON body or from a posted form. */
export async function bodyFields(request: Request): Promise<Record<string, unknown>> {
  try {
    if (wantsJson(request)) {
      const parsed: unknown = await request.json();
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    }
    const form = await request.formData();
    const fields: Record<string, unknown> = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === "string") {
        fields[key] = value;
      }
    }
    return fields;
  } catch {
    return {};
  }
}
