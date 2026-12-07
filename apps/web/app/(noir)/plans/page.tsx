import type { Metadata } from "next";
import { PlansScreen } from "@/components/noir/plans/PlansScreen";
import { requestLang, requestSurface } from "@/lib/noir/request";
import { type PlansStateName, plansStateFor, trialDaysLeft } from "@/lib/noir/states";
import { latestPayment } from "@/lib/noir/store";
import { noirStore } from "@/lib/noir/storeSelect";
import { paymentsOpen } from "@/lib/noir/surface";
import { currentVisitor } from "@/lib/noir/visitor";
import { tierPrices } from "@/lib/payments/service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  return { title: lang === "he" ? "OmniAgent · תוכניות וחיוב" : "OmniAgent · Plans and billing" };
}

const REVIEW_STATES: PlansStateName[] = ["none", "trial-active", "payment-pending", "failed"];

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function PlansPage({ searchParams }: { searchParams: Search }) {
  const [lang, surface, params, tiers] = await Promise.all([
    requestLang(),
    requestSurface(),
    searchParams,
    tierPrices(),
  ]);
  const payOpen = paymentsOpen(surface, process.env.OMNI_PAYMENTS_LIVE);

  let current: PlansStateName = "none";
  let daysLeft = 0;
  // Design review only, never on production: ?state=<name> shows that state as drawn.
  const asked = typeof params.state === "string" ? params.state : "";
  if (surface === "app" && (REVIEW_STATES as string[]).includes(asked)) {
    current = asked as PlansStateName;
    daysLeft = 7;
  } else {
    const visitor = await currentVisitor();
    if (visitor) {
      try {
        const now = Date.now();
        const latest = latestPayment(await noirStore().paymentsByVisitor(visitor));
        current = plansStateFor(latest, now);
        daysLeft = latest?.paidAt ? trialDaysLeft(latest.paidAt, now) : 0;
      } catch {
        current = "none";
      }
    }
  }
  return (
    <PlansScreen
      current={current}
      lang={lang}
      payOpen={payOpen}
      tiers={tiers}
      trialDaysLeft={daysLeft}
    />
  );
}
