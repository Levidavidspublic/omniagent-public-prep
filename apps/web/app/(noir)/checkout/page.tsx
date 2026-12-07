import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutScreen } from "@/components/noir/checkout/CheckoutScreen";
import { orderIdLooksValid } from "@/lib/noir/ids";
import { requestLang, requestSurface } from "@/lib/noir/request";
import { noirStore } from "@/lib/noir/storeSelect";
import { paymentsOpen } from "@/lib/noir/surface";
import { currentVisitor } from "@/lib/noir/visitor";
import { parsePlan, TRIAL_PLAN } from "@/lib/payments/plans";
import { priceOf, refreshCryptoOrder } from "@/lib/payments/service";
import { type OrderView, orderView } from "@/lib/payments/view";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  return { title: lang === "he" ? "OmniAgent · תשלום" : "OmniAgent · Checkout" };
}

const REVIEW_STATES = [
  "summary",
  "awaiting-payment",
  "confirming",
  "success",
  "expired",
  "underpaid",
  "processor-down",
] as const;

type Review = (typeof REVIEW_STATES)[number];
type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function CheckoutPage({ searchParams }: { searchParams: Search }) {
  const [lang, surface, params] = await Promise.all([
    requestLang(),
    requestSurface(),
    searchParams,
  ]);
  const payOpen = paymentsOpen(surface, process.env.OMNI_PAYMENTS_LIVE);

  // An order this browser started earlier: show it where it stands.
  let order: OrderView | null = null;
  let orderPlan: string | null = null;
  const orderId = typeof params.order === "string" ? params.order : null;
  const visitor = orderIdLooksValid(orderId) ? await currentVisitor() : null;
  if (orderIdLooksValid(orderId) && visitor) {
    try {
      const store = noirStore();
      const found = await store.getPayment(orderId);
      if (found && found.visitorHash === visitor) {
        const now = Date.now();
        const fresh =
          found.provider === "nowpayments" ? await refreshCryptoOrder(store, found, now) : found;
        order = orderView(fresh, now);
        orderPlan = fresh.plan;
      }
    } catch {
      order = null;
    }
  }

  const plan = parsePlan(orderPlan ?? params.plan ?? TRIAL_PLAN);
  const price = plan ? await priceOf(plan) : null;
  // A plan whose price is still OPEN cannot be paid for: back to the Plans page.
  if (!(plan && price)) {
    redirect("/plans");
  }

  // Design review only, never on production: ?state=<name> shows that state as drawn.
  const asked = typeof params.state === "string" ? params.state : "";
  const review =
    surface === "app" && order === null
      ? (REVIEW_STATES as readonly string[]).includes(asked)
        ? (asked as Review)
        : null
      : null;

  return (
    <CheckoutScreen
      lang={lang}
      order={order}
      payOpen={payOpen}
      plan={plan}
      price={price}
      review={review}
    />
  );
}
