import { createWhoamiClient } from "@/lib/data/client";
import { readOwnProfile } from "@/lib/insforge/whoami";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return readOwnProfile(request, {
    backendUrl: process.env.INSFORGE_BACKEND_URL,
    approvedOrigin: process.env.INSFORGE_APPROVED_ORIGIN,
    createClient: createWhoamiClient,
  });
}
