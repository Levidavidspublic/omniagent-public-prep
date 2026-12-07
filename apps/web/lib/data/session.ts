import { SESSION_COOKIE_NAMES } from "@app/backend";
import { createClient } from "@insforge/sdk";
import { updateSession } from "@insforge/sdk/ssr";
import { type NextRequest, NextResponse } from "next/server";
import {
  isProductionRequest,
  protectedSessionAllowed,
  serverSurfaceInput,
} from "@/lib/noir/surface";
import { requireConfig, serverClient } from "./client";
import { insforgePublicConfig } from "./config";
import { waitlistEmailApproved } from "./waitlist";

export function sessionErrorKind(error: unknown): "unavailable" | "not_authenticated" {
  if (!error || typeof error !== "object") {
    return "not_authenticated";
  }
  const record = error as { statusCode?: unknown; error?: unknown };
  const code = record.error;
  const status = record.statusCode;
  if (
    code === "REQUEST_TIMEOUT" ||
    code === "NETWORK_ERROR" ||
    code === "UNEXPECTED_ERROR" ||
    code === "PARSE_ERROR"
  ) {
    return "unavailable";
  }
  if (typeof status === "number" && (status === 0 || status === 408 || status >= 500)) {
    return "unavailable";
  }
  return "not_authenticated";
}

/** Asks InsForge whether the cookie session is real. A decoded JWT is not proof. */
export async function probeCurrentSession(
  host?: string | null
): Promise<"in" | "out" | "denied" | "unavailable"> {
  const config = requireConfig();
  if (!config) {
    return "out";
  }
  try {
    const client = await serverClient(config);
    const session = await client.auth.getCurrentUser();
    if (session.error) {
      return sessionErrorKind(session.error) === "unavailable" ? "unavailable" : "out";
    }
    if (!session.data?.user?.id) {
      return "out";
    }
    const invite = serverSurfaceInput(host);
    if (!(await protectedSessionAllowed(invite, session.data.user, waitlistEmailApproved))) {
      return "denied";
    }
    return "in";
  } catch {
    return "unavailable";
  }
}

export async function continueWithSession(request: NextRequest): Promise<{
  response: NextResponse;
  signedIn: boolean;
  unavailable: boolean;
}> {
  const response = NextResponse.next({ request: { headers: request.headers } });
  const config = insforgePublicConfig();
  if (!config) {
    return { response, signedIn: false, unavailable: false };
  }
  const invite = serverSurfaceInput(request.headers.get("host"));
  const protectedProduction = isProductionRequest(invite);
  try {
    const result = await updateSession({
      ...config,
      requestCookies: request.cookies,
      responseCookies: response.cookies,
    });
    if (result.error) {
      const unavailable = sessionErrorKind(result.error) === "unavailable";
      return {
        response: unavailable
          ? NextResponse.next({ request: { headers: request.headers } })
          : response,
        signedIn: false,
        unavailable,
      };
    }
    if (!result.accessToken) {
      return { response, signedIn: false, unavailable: false };
    }
    if (!protectedProduction) {
      const client = createClient({
        ...config,
        accessToken: result.accessToken,
        isServerMode: true,
      });
      const current = await client.auth.getCurrentUser();
      if (current.error) {
        const unavailable = sessionErrorKind(current.error) === "unavailable";
        return {
          response: unavailable
            ? NextResponse.next({ request: { headers: request.headers } })
            : response,
          signedIn: false,
          unavailable,
        };
      }
      return { response, signedIn: Boolean(current.data?.user?.id), unavailable: false };
    }
    if (result.accessToken) {
      const client = createClient({
        ...config,
        accessToken: result.accessToken,
        isServerMode: true,
      });
      const current = await client.auth.getCurrentUser();
      if (current.error && sessionErrorKind(current.error) === "unavailable") {
        return {
          response: NextResponse.next({ request: { headers: request.headers } }),
          signedIn: false,
          unavailable: true,
        };
      }
      if (
        !current.error &&
        (await protectedSessionAllowed(invite, current.data?.user, waitlistEmailApproved))
      ) {
        return { response, signedIn: true, unavailable: false };
      }
    }
  } catch {
    return {
      response: NextResponse.next({ request: { headers: request.headers } }),
      signedIn: false,
      unavailable: true,
    };
  }
  const denied = NextResponse.next({ request: { headers: request.headers } });
  for (const name of SESSION_COOKIE_NAMES) {
    denied.cookies.delete(name);
  }
  return { response: denied, signedIn: false, unavailable: false };
}

export function copySessionCookies(from: NextResponse, to: NextResponse): NextResponse {
  const cookies = from.headers.getSetCookie?.() ?? [];
  for (const cookie of cookies) {
    to.headers.append("set-cookie", cookie);
  }
  return to;
}
