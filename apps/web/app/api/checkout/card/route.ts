import { NextResponse } from "next/server";
import { newOrderId } from "@/lib/noir/ids";
import { callerKey } from "@/lib/noir/http";
import { requestOrigin, requestSurface } from "@/lib/noir/request";
import { noirStore } from "@/lib/noir/storeSelect";
import { paymentsOpen } from "@/lib/noir/surface";
import { ensureVisitor } from "@/lib/noir/visitor";
import { parsePlan } from "@/lib/payments/plans";
import { priceOf, whopConfig, whopPlanId } from "@/lib/payments/service";
import { createWhopCheckout } from "@/lib/payments/whop";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ORDERS_PER_WINDOW = 6;
const WINDOW_MS = 10 * 60 * 1000;

/**
 * Card checkout through Whop. Sends the buyer to Whop's hosted checkout for the
 * plan, with our order id in the metadata. Anything not ready (payments closed,
 * no Whop key, no plan id, no price on the plan) goes back to the Plans page,
 * where the card button is shown switched off with the reason.
 */
export async function GET(request: Request) {
  const back = NextResponse.redirect(new URL("/plans", request.url), 303);
  const plan = parsePlan(new URL(request.url).searchParams.get("plan"));
  const config = whopConfig();
  if (!(plan && config) || !paymentsOpen(await requestSurface(), process.env.OMNI_PAYMENTS_LIVE)) {
    return back;
  }
  const planId = whopPlanId(plan);
  const price = planId ? await priceOf(plan) : null;
  if (!(planId && price)) {
    return back;
  }
  try {
    const store = noirStore();
    const now = Date.now();
    if (!(await store.allow(callerKey(request, "card"), ORDERS_PER_WINDOW, WINDOW_MS, now))) {
      return back;
    }
    const visitor = await ensureVisitor();
    const id = newOrderId();
    const origin = await requestOrigin();
    const url = await createWhopCheckout(config, {
      planId,
      orderId: id,
      returnUrl: `${origin}/checkout?order=${id}`,
    });
    if (!url) {
      return back;
    }
    await store.createPayment({
      id,
      provider: "whop",
      plan,
      status: "waiting",
      providerStatus: null,
      visitorHash: visitor,
      priceAmount: price.amount,
      priceCurrency: price.currency,
      payCurrency: null,
      payAmount: null,
      payAddress: null,
      payExtraId: null,
      invoiceId: null,
      paymentId: null,
      expiresAt: null,
      paidAt: null,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.redirect(url, 303);
  } catch {
    return back;
  }
}
