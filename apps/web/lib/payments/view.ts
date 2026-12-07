// What the browser is told about an order: enough to pay it and to show its
// state, nothing else (no visitor hash, no provider ids).

import { type CheckoutStateName, checkoutStateFor } from "../noir/states.ts";
import type { PaymentRecord } from "../noir/store.ts";

export type OrderView = {
  id: string;
  plan: string;
  state: CheckoutStateName;
  coin: string | null;
  amount: number | null;
  address: string | null;
  extraId: string | null;
  expiresAt: number | null;
};

export function orderView(order: PaymentRecord, now: number): OrderView {
  return {
    id: order.id,
    plan: order.plan,
    state: checkoutStateFor(order, now),
    coin: order.payCurrency,
    amount: order.payAmount,
    address: order.payAddress,
    extraId: order.payExtraId,
    expiresAt: order.expiresAt,
  };
}
