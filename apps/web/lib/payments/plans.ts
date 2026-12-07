// The plans on the Plans page (O-23). One price is decided: the $1 trial for
// 10 days (Amit, 8 and 10 Nov 2026). Every other price is OPEN until a Whop
// plan carries it, so no amount for those lives in this file.

import type { Line } from "../noir/copy.ts";

export const TRIAL_PLAN = "trial";
export const TRIAL_PRICE_USD = 1;

export type TierId = "tier-1" | "tier-2" | "tier-3" | "tier-4" | "tier-5" | "tier-6";
export type PlanId = typeof TRIAL_PLAN | TierId;

export type Tier = {
  id: TierId;
  /** What the plan is for; null renders the design's "To be announced". */
  line: Line | null;
  /** Name of the variable that holds this tier's Whop plan id. */
  whopVariable: string;
};

export const TIERS: Tier[] = [
  {
    id: "tier-1",
    line: { en: "Personal use.", he: "שימוש אישי." },
    whopVariable: "WHOP_PLAN_ID_TIER_1",
  },
  {
    id: "tier-2",
    line: {
      en: "Agentic work, plus an API key and the CLI.",
      he: "עבודה עם סוכנים, ובנוסף מפתח API ו-CLI.",
    },
    whopVariable: "WHOP_PLAN_ID_TIER_2",
  },
  { id: "tier-3", line: null, whopVariable: "WHOP_PLAN_ID_TIER_3" },
  { id: "tier-4", line: null, whopVariable: "WHOP_PLAN_ID_TIER_4" },
  { id: "tier-5", line: null, whopVariable: "WHOP_PLAN_ID_TIER_5" },
  { id: "tier-6", line: null, whopVariable: "WHOP_PLAN_ID_TIER_6" },
];

export const TRIAL_WHOP_VARIABLE = "WHOP_PLAN_ID_TRIAL";

export function parsePlan(raw: unknown): PlanId | null {
  if (raw === TRIAL_PLAN) {
    return TRIAL_PLAN;
  }
  return TIERS.find((tier) => tier.id === raw)?.id ?? null;
}

export function whopVariableFor(plan: PlanId): string {
  if (plan === TRIAL_PLAN) {
    return TRIAL_WHOP_VARIABLE;
  }
  return TIERS.find((tier) => tier.id === plan)?.whopVariable ?? "";
}

export type Price = { amount: number; currency: string; periodDays: number | null };

/** "$20" for US dollars, "20 EUR" otherwise; whole amounts lose their ".00". */
export function formatPrice(price: Price): string {
  const amount = Number.isInteger(price.amount) ? String(price.amount) : price.amount.toFixed(2);
  return price.currency === "usd" ? `$${amount}` : `${amount} ${price.currency.toUpperCase()}`;
}

export function isMonthly(price: Price): boolean {
  return price.periodDays !== null && price.periodDays >= 28 && price.periodDays <= 31;
}
