import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireConfig, serverClient } from "@/lib/data/client";
import { protectedSessionAllowed, serverSurfaceInput } from "@/lib/noir/surface";
import { waitlistEmailApproved } from "@/lib/data/waitlist";
import { createWhopCheckout, whopPlanIds } from "@/lib/payments/whop";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const failure = () => NextResponse.redirect(new URL("/billing", origin), 303);
  const config = requireConfig();
  const apiKey = process.env.WHOP_API_KEY?.trim();
  const accountId = process.env.WHOP_ACCOUNT_ID?.trim();
  const planId = new URL(request.url).searchParams.get("plan");
  if (!config || !apiKey || !accountId || !planId || !whopPlanIds(process.env.NEXT_PUBLIC_WHOP_PLAN_IDS).includes(planId)) {
    return failure();
  }
  try {
    const current = await (await serverClient(config)).auth.getCurrentUser();
    const user = current.data?.user;
    if (
      current.error ||
      !user?.id ||
      !(await protectedSessionAllowed(
        serverSurfaceInput(request.headers.get("host")),
        user,
        waitlistEmailApproved
      ))
    ) {
      return failure();
    }
    const url = await createWhopCheckout(
      { apiKey, accountId },
      { planId, userId: user.id, checkoutId: randomUUID(), returnUrl: `${origin}/billing?checkout=complete` }
    );
    return url ? NextResponse.redirect(url, 303) : failure();
  } catch {
    return failure();
  }
}
