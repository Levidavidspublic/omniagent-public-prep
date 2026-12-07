import { NextResponse } from "next/server";
import { noirStore } from "@/lib/noir/storeSelect";
import { IPN_SIGNATURE_HEADER, type NowPayment, verifyIpn } from "@/lib/payments/nowpayments";
import { applyNowNotification, nowIpnSecret } from "@/lib/payments/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * NOWPayments IPN. The signature is checked against the raw body with the IPN
 * secret before anything is read from it. Their docs ask for an answer within
 * three seconds, so this only verifies, records and returns.
 */
export async function POST(request: Request) {
  const secret = nowIpnSecret();
  if (!secret) {
    return NextResponse.json({ ok: false, error: "not configured" }, { status: 503 });
  }
  const raw = await request.text();
  if (!verifyIpn(raw, request.headers.get(IPN_SIGNATURE_HEADER), secret)) {
    return NextResponse.json({ ok: false, error: "signature" }, { status: 401 });
  }
  try {
    const outcome = await applyNowNotification(
      noirStore(),
      JSON.parse(raw) as NowPayment,
      Date.now()
    );
    // Unknown and mismatched orders are acknowledged so they are not retried forever.
    return NextResponse.json({ ok: true, outcome });
  } catch {
    // Not stored: answer with an error so NOWPayments sends it again.
    return NextResponse.json({ ok: false, error: "store" }, { status: 500 });
  }
}
