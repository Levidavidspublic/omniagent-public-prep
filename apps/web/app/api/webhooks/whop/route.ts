import { NextResponse } from "next/server";
import { adminClient } from "@/lib/data/client";
import { orderIdLooksValid } from "@/lib/noir/ids";
import { noirStore } from "@/lib/noir/storeSelect";
import {
  mapWhopEvent,
  verifyWhopWebhook,
  whopEntitlement,
  whopOrderId,
  whopPlanIds,
} from "@/lib/payments/whop";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Whop webhook (Standard Webhooks). The signature over `{id}.{timestamp}.{raw body}`
 * is checked first; then the payment event is recorded on the order named in the
 * checkout metadata. Whop retries until it gets a 2xx, and may deliver twice.
 */
export async function POST(request: Request) {
  const secret = process.env.WHOP_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ ok: false, error: "not configured" }, { status: 503 });
  }
  const raw = await request.text();
  const id = request.headers.get("webhook-id");
  const verified = verifyWhopWebhook(
    raw,
    {
      id,
      timestamp: request.headers.get("webhook-timestamp"),
      signature: request.headers.get("webhook-signature"),
    },
    secret,
    Date.now()
  );
  if (!(verified && id)) {
    return NextResponse.json({ ok: false, error: "signature" }, { status: 401 });
  }
  let event: unknown;
  try {
    event = JSON.parse(raw) as { type?: unknown; data?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "body" }, { status: 400 });
  }
  const legacy = event as { type?: unknown; data?: unknown };
  const legacyStatus = mapWhopEvent(legacy.type);
  const orderId = whopOrderId(legacy.data);
  if (legacyStatus && orderIdLooksValid(orderId)) {
    try {
      const store = noirStore();
      const order = await store.getPayment(orderId);
      if (!order || order.provider !== "whop") {
        return NextResponse.json({ ok: true, outcome: "unknown" });
      }
      const now = Date.now();
      const paymentId = (legacy.data as { id?: unknown } | null)?.id;
      const result = await store.advancePayment(order.id, {
        status: legacyStatus,
        providerStatus: String(legacy.type),
        paymentId: typeof paymentId === "string" && paymentId.startsWith("pay_") ? paymentId : null,
        now,
      });
      await store.recordEvent(order.id, id.replace(/[^A-Za-z0-9_.-]/g, "-"), {
        provider: "whop",
        type: String(legacy.type),
        receivedAt: now,
      });
      return NextResponse.json({ ok: true, outcome: result?.changed ? "updated" : "unchanged" });
    } catch {
      return NextResponse.json({ ok: false, error: "store" }, { status: 500 });
    }
  }

  const entitlement = whopEntitlement(
    id,
    event,
    whopPlanIds(process.env.NEXT_PUBLIC_WHOP_PLAN_IDS)
  );
  if (!entitlement) {
    return NextResponse.json({ ok: true, outcome: "ignored" });
  }
  try {
    const client = adminClient();
    if (!client) {
      throw new Error("admin unavailable");
    }
    const result = await client.database.rpc("process_whop_event", {
      p_event_id: entitlement.eventId,
      p_user_id: entitlement.userId,
      p_plan_id: entitlement.planId,
      p_active: entitlement.active,
      p_event_type: entitlement.eventType,
      p_event_at: new Date(Number(request.headers.get("webhook-timestamp")) * 1000).toISOString(),
    });
    if (result.error) {
      throw new Error("write failed");
    }
    return NextResponse.json({ ok: true, outcome: result.data ? "updated" : "duplicate" });
  } catch {
    return NextResponse.json({ ok: false, error: "store" }, { status: 500 });
  }
}
