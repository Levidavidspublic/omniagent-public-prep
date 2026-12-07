import "./checkout.css";
import { CheckoutFlow } from "@/components/noir/checkout/CheckoutFlow";
import { PublicShell } from "@/components/noir/shared/PublicShell";
import { SceneEffects } from "@/components/noir/shared/SceneEffects";
import { type Lang, translator } from "@/lib/noir/lang";
import {
  formatPrice,
  isMonthly,
  type PlanId,
  type Price,
  TIERS,
  TRIAL_PLAN,
} from "@/lib/payments/plans";
import type { OrderView } from "@/lib/payments/view";

type Props = {
  lang: Lang;
  plan: PlanId;
  price: Price;
  payOpen: boolean;
  order: OrderView | null;
  review: OrderView["state"] | "processor-down" | null;
};

/** O-24 · Crypto checkout and result (DESIGN.md screen map: /checkout). */
export function CheckoutScreen({ lang, plan, price, payOpen, order, review }: Props) {
  const t = translator(lang);
  const trial = plan === TRIAL_PLAN;
  const amount = formatPrice(price);
  const tier = TIERS.find((entry) => entry.id === plan);
  const name = trial ? t("The $1 trial", "הניסיון ב-1$") : t(`${amount} plan`, `תוכנית ${amount}`);
  const cycle = trial
    ? t("for 10 days", "ל-10 ימים")
    : isMonthly(price)
      ? t("a month", "לחודש")
      : "";
  const what = trial
    ? t(
        "$1 for 10 days, with the $50 plan's usage. In straight away, no waiting.",
        "1$ ל-10 ימים, עם השימוש של תוכנית ה-50$. נכנסים מיד, בלי לחכות."
      )
    : tier?.line
      ? t(tier.line.en, tier.line.he)
      : t("To be announced.", "עדיין לא הוכרז.");
  const keep: Record<string, string> = { plan };
  if (order) {
    keep.order = order.id;
  }

  return (
    <PublicShell
      keep={keep}
      lang={lang}
      skip={{ href: "#checkout", label: t("Skip to checkout", "דלג לתשלום") }}
      title={t("Checkout", "תשלום")}
    >
      <main className="page-wrap" data-screen="S20b" id="checkout">
        <div className="scene">
          <img
            alt={t(
              "A steel safe with a combination dial, painted in black and white.",
              "כספת פלדה עם גלגל סוד, בציור שחור־לבן."
            )}
            className="scene__img"
            height={1875}
            src="/noir/painting-safe.jpg"
            width={1400}
          />
          <div className="scene__wash" />
          <div className="scene__dots" />
          <div className="scene__blinds" />
          <div className="scene__light" />
          <div className="scene__vignette" />
          <div className="scene__grain" />
        </div>
        <p aria-hidden="true" className="scene__word">
          PAY
        </p>
        <figure className="scene__caption">
          <figcaption>{t("Fig. 8: A safe, and a countdown.", "איור 8: כספת וסודר.")}</figcaption>
        </figure>
        <div className="page">
          <header className="page__head reveal">
            <p className="kicker">{t("Payment · crypto", "תשלום · קריפטו")}</p>
            <h1 className="display" data-head={true}>
              {trial ? (
                <>
                  <span>{t("Pay $1 and skip the ", "שלמו 1$ ודלגו על ה")}</span>
                  <em>{t("line.", "תור.")}</em>
                </>
              ) : (
                <>
                  <span>{t("Pay for the ", "שלמו עבור תוכנית ")}</span>
                  <em>{t(`${amount} plan.`, `${amount}.`)}</em>
                </>
              )}
            </h1>
          </header>

          <section
            aria-labelledby="summary-h"
            className="card glass reveal d1"
            data-component="glass-card"
          >
            <aside aria-hidden="true" className="float-chip" data-component="chip">
              <span className="float-chip__v">
                {t("Crypto now. Cards soon.", "קריפטו עכשיו. כרטיסי אשראי בקרוב.")}
              </span>
            </aside>
            <div className="card__head">
              <h2 className="card__title" id="summary-h">
                {t("Order summary", "סיכום ההזמנה")}
              </h2>
            </div>
            <p className="price">
              <span data-plan-price={true}>{amount}</span>{" "}
              <small data-plan-cycle={true}>{cycle}</small>
            </p>
            <div className="row">
              <span className="row__label">{t("Plan", "תוכנית")}</span>
              <span className="row__value" data-plan-name={true}>
                {name}
              </span>
            </div>
            <div className="row row--stack">
              <span className="row__body" data-plan-what={true}>
                {what}
              </span>
            </div>
          </section>

          <CheckoutFlow initial={order} lang={lang} payOpen={payOpen} plan={plan} review={review} />
        </div>
      </main>
      <SceneEffects kind="shell" />
    </PublicShell>
  );
}
