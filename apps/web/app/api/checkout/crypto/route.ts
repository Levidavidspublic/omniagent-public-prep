import { NextResponse } from "next/server";
import { bodyFields, callerKey, sameOrigin } from "@/lib/noir/http";
import { requestOrigin, requestSurface } from "@/lib/noir/request";
import { noirStore } from "@/lib/noir/storeSelect";
import { paymentsOpen } from "@/lib/noir/surface";
import { ensureVisitor } from "@/lib/noir/visitor";
import { orderView } from "@/lib/payments/view";
import { coinById } from "@/lib/payments/nowpayments";
import { parsePlan } from "@/lib/payments/plans";
import { type CryptoProblem, startCryptoOrder } from "@/lib/payments/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ORDERS_PER_WINDOW = 6;
const WINDOW_MS = 10 * 60 * 1000;

const STATUS: Record<CryptoProblem | "origin" | "rate", number> = {
  origin: 403,
  closed: 403,
  plan: 400,
  coin: 400,
  "too-small": 422,
  rate: 429,
  down: 503,
};

function refuse(problem: CryptoProblem | "origin" | "rate") {
  return NextResponse.json({ ok: false, error: problem }, { status: STATUS[problem] });
}

/** Starts a crypto order for one plan and one coin. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return refuse("origin");
  }
  // Paid plans are closed on the coming-soon surface until the owner opens them.
  if (!paymentsOpen(await requestSurface(), process.env.OMNI_PAYMENTS_LIVE)) {
    return refuse("closed");
  }
  const fields = await bodyFields(request);
  const plan = parsePlan(fields.plan);
  const coin = coinById(fields.coin);
  if (!plan) {
    return refuse("plan");
  }
  if (!coin) {
    return refuse("coin");
  }
  try {
    const store = noirStore();
    const now = Date.now();
    if (!(await store.allow(callerKey(request, "order"), ORDERS_PER_WINDOW, WINDOW_MS, now))) {
      return refuse("rate");
    }
    const visitor = await ensureVisitor();
    const result = await startCryptoOrder(store, {
      plan,
      coin: coin.id,
      visitor,
      origin: await requestOrigin(),
      now,
    });
    if (!result.ok) {
      return refuse(result.problem);
    }
    return NextResponse.json({ ok: true, order: orderView(result.order, now) });
  } catch {
    return refuse("down");
  }
}
