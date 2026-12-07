import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { requireConfig, serverClient } from "@/lib/data/client";
import { protectedSessionAllowed, serverSurfaceInput } from "@/lib/noir/surface";
import { waitlistEmailApproved } from "@/lib/data/waitlist";
import { whopPlanIds } from "@/lib/payments/whop";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const config = requireConfig();
  if (!config) {
    redirect("/sign-in");
  }
  const client = await serverClient(config);
  const current = await client.auth.getCurrentUser();
  const host = (await headers()).get("host");
  if (
    current.error ||
    !(await protectedSessionAllowed(serverSurfaceInput(host), current.data?.user, waitlistEmailApproved))
  ) {
    redirect("/sign-in");
  }
  const plans = whopPlanIds(process.env.NEXT_PUBLIC_WHOP_PLAN_IDS);
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-16" dir="ltr">
      <h1 className="font-bold text-4xl">OmniAgent plans</h1>
      <p className="mt-3 text-neutral-600">Private beta billing. Choose a plan to continue on Whop.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {plans.map((planId, index) => (
          <a className="rounded-xl border p-6 font-semibold hover:bg-neutral-50" href={`/api/billing/whop?plan=${encodeURIComponent(planId)}`} key={planId}>
            Plan {index + 1}
            <span className="mt-2 block font-normal text-sm text-neutral-500">Secure checkout by Whop</span>
          </a>
        ))}
      </div>
      {plans.length === 0 ? <p className="mt-10">Billing is not configured yet.</p> : null}
    </main>
  );
}
