import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { type WaitingState, WaitingScreen } from "@/components/noir/waiting/WaitingScreen";
import { requestLang, requestSurface } from "@/lib/noir/request";
import { latestPayment } from "@/lib/noir/store";
import { noirStore } from "@/lib/noir/storeSelect";
import { paymentsOpen } from "@/lib/noir/surface";
import { waitingStateFor } from "@/lib/noir/states";
import { currentVisitor } from "@/lib/noir/visitor";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  return { title: lang === "he" ? "OmniAgent · אתם בתור" : "OmniAgent · You're in the queue" };
}

const STATES: WaitingState[] = [
  "waiting",
  "seats-full",
  "approved",
  "paid-trial",
  "payment-pending",
  "payment-failed",
];

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function WaitingPage({ searchParams }: { searchParams: Search }) {
  const [lang, surface, params] = await Promise.all([
    requestLang(),
    requestSurface(),
    searchParams,
  ]);
  const payOpen = paymentsOpen(surface, process.env.OMNI_PAYMENTS_LIVE);

  // Design review only, never on production: ?state=<name> shows that state as drawn.
  const asked = typeof params.state === "string" ? params.state : "";
  if (surface === "app" && (STATES as string[]).includes(asked)) {
    return <WaitingScreen lang={lang} payOpen={payOpen} state={asked as WaitingState} useCase="" />;
  }

  const visitor = await currentVisitor();
  if (!visitor) {
    redirect("/#join");
  }
  let state: WaitingState | null = null;
  let useCase = "";
  try {
    const store = noirStore();
    const [found, payments] = await Promise.all([
      store.waitlistByVisitor(visitor),
      store.paymentsByVisitor(visitor),
    ]);
    state = waitingStateFor(found, latestPayment(payments));
    useCase = found?.owner ? (found.entry.useCase ?? "") : "";
  } catch {
    // The store is unreachable: the visitor did join (they hold the cookie), so the queue screen is still true.
    state = "waiting";
  }
  if (!state) {
    redirect("/#join");
  }
  return <WaitingScreen lang={lang} payOpen={payOpen} state={state} useCase={useCase} />;
}
