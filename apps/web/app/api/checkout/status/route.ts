import { NextResponse } from "next/server";
import { orderIdLooksValid } from "@/lib/noir/ids";
import { noirStore } from "@/lib/noir/storeSelect";
import { currentVisitor } from "@/lib/noir/visitor";
import { refreshCryptoOrder } from "@/lib/payments/service";
import { orderView } from "@/lib/payments/view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The state of one order, for the browser that started it. */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("order");
  const visitor = await currentVisitor();
  if (!(orderIdLooksValid(id) && visitor)) {
    return NextResponse.json({ ok: false, error: "order" }, { status: 404 });
  }
  try {
    const store = noirStore();
    const found = await store.getPayment(id);
    // Someone else's order answers exactly like a missing one.
    if (!found || found.visitorHash !== visitor) {
      return NextResponse.json({ ok: false, error: "order" }, { status: 404 });
    }
    const now = Date.now();
    const order =
      found.provider === "nowpayments" ? await refreshCryptoOrder(store, found, now) : found;
    return NextResponse.json({ ok: true, order: orderView(order, now) });
  } catch {
    return NextResponse.json({ ok: false, error: "down" }, { status: 503 });
  }
}
