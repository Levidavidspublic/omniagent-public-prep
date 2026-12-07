import "./plans.css";
import { PublicShell } from "@/components/noir/shared/PublicShell";
import { SceneEffects } from "@/components/noir/shared/SceneEffects";
import { PAYMENTS_CLOSED, PRICE_OPEN } from "@/lib/noir/copy";
import { type Lang, translator } from "@/lib/noir/lang";
import type { PlansStateName } from "@/lib/noir/states";
import { formatPrice, isMonthly, TIERS } from "@/lib/payments/plans";
import type { TierPrice } from "@/lib/payments/service";

type Props = {
  lang: Lang;
  /** False while paid plans are closed (production today). */
  payOpen: boolean;
  /** One entry per tier: its Whop price, or null while the price is OPEN. */
  tiers: TierPrice[];
  /** What a real order of this visitor supports; "none" hides the Current plan card. */
  current: PlansStateName;
  trialDaysLeft: number;
};

/** O-23 · Plans and billing (DESIGN.md screen map: /plans). */
export function PlansScreen({ lang, payOpen, tiers, current, trialDaysLeft }: Props) {
  const t = translator(lang);
  const trialRunning = current === "trial-active";
  const cardsLive = tiers.some((tier) => tier.cardReady);
  const daysLeft =
    trialDaysLeft === 1
      ? t("1 day left", "נשאר יום אחד")
      : t(`${trialDaysLeft} days left`, `נשארו ${trialDaysLeft} ימים`);
  const priced = tiers.flatMap((tier) => (tier.price ? [tier.price] : []));
  const range =
    priced.length === tiers.length && priced.every(isMonthly)
      ? `${formatPrice(priced.reduce((a, b) => (a.amount <= b.amount ? a : b)))} ${t("to", "עד")} ${formatPrice(
          priced.reduce((a, b) => (a.amount >= b.amount ? a : b))
        )} ${t("a month", "לחודש")}`
      : null;

  return (
    <PublicShell
      lang={lang}
      skip={{ href: "#plans", label: t("Skip to plans", "דלג לתוכניות") }}
      title={t("Plans and billing", "תוכניות וחיוב")}
    >
      <main className="page-wrap" data-current-state={current} data-screen="S20" id="plans">
        <div className="scene">
          <img
            alt={t(
              "A brass cash register and an open ledger on a shop counter, painted in black and white.",
              "קופה רושמת מפליז ופנקס פתוח על דלפק, בציור שחור־לבן."
            )}
            className="scene__img"
            height={1875}
            src="/noir/painting-cash-register.jpg"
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
          BILLING
        </p>
        <figure className="scene__caption">
          <figcaption>
            {t("Fig. 7: Brass till, ledger open.", "איור 7: קופה רושמת מפליז, פנקס פתוח.")}
          </figcaption>
        </figure>
        <div className="page">
          <header className="page__head reveal">
            <p className="kicker">
              {t("Beta seats · trials · plans", "מקומות בבטא · ניסיונות · תוכניות")}
            </p>
            <h1 className="display">
              <span>{t("Plans and ", "תוכניות ")}</span>
              <em>{t("billing.", "וחיוב.")}</em>
            </h1>
          </header>

          {current === "none" ? null : (
            <section
              aria-labelledby="current-h"
              className="card glass reveal d1"
              data-component="glass-card"
            >
              <div className="card__head">
                <h2 className="card__title" id="current-h">
                  {t("Current plan", "התוכנית הנוכחית")}
                </h2>
                <span className="card__tags">
                  {current === "trial-active" ? (
                    <span className="badge badge--ink">{t("Trial", "ניסיון")}</span>
                  ) : null}
                  {current === "payment-pending" ? (
                    <span className="badge badge--ink">{t("Payment pending", "ממתין לאישור")}</span>
                  ) : null}
                  {current === "failed" ? (
                    <span className="badge">{t("Payment failed", "התשלום נכשל")}</span>
                  ) : null}
                </span>
              </div>
              <div className="row">
                <span className="row__label">{t("Plan", "תוכנית")}</span>
                <span className="row__value row__value--mono">{t("$1 trial", "ניסיון ב-1$")}</span>
              </div>
              {current === "trial-active" ? (
                <>
                  <div className="row">
                    <span className="row__label">{t("Trial", "ניסיון")}</span>
                    <span className="row__value">{daysLeft}</span>
                  </div>
                  <div className="row">
                    <span className="row__label">{t("Usage", "שימוש")}</span>
                    <span className="row__value">{t("OPEN", "פתוח")}</span>
                  </div>
                </>
              ) : null}
              {current === "payment-pending" ? (
                <p className="alert alert--info" role="status">
                  <span aria-hidden="true" className="alert__icon">
                    i
                  </span>
                  <span>
                    {t(
                      "Waiting for your payment to confirm. This can take a few minutes.",
                      "ממתינים לאישור התשלום. זה יכול לקחת כמה דקות."
                    )}
                  </span>
                </p>
              ) : null}
              {current === "failed" ? (
                <>
                  <p className="alert alert--danger" role="alert">
                    <span aria-hidden="true" className="alert__icon">
                      !
                    </span>
                    <span>
                      {t("That payment didn't go through. Try again.", "התשלום לא עבר. נסו שוב.")}
                    </span>
                  </p>
                  {payOpen ? (
                    <div className="row row--stack">
                      <a className="button" data-component="button" href="/checkout?plan=trial">
                        {t("Try again", "נסו שוב")}
                      </a>
                    </div>
                  ) : null}
                </>
              ) : null}
            </section>
          )}

          <section
            aria-labelledby="trial-h"
            className="card glass reveal d2"
            data-component="plan-card"
          >
            {range ? (
              <aside aria-hidden="true" className="float-chip" data-component="chip">
                <span className="float-chip__v">{range}</span>
              </aside>
            ) : null}
            <div className="card__head">
              <h2 className="card__title" id="trial-h">
                {t("The $1 trial", "הניסיון ב-1$")}
              </h2>
              <span className="badge">{t("No approval", "ללא אישור")}</span>
            </div>
            <div className="trial">
              <p className="trial__price" lang="en">
                {"$1 "}
                <small>{t("for 10 days", "ל-10 ימים")}</small>
              </p>
              <ul className="trial__facts">
                <li>{t("In straight away, no waiting.", "נכנסים מיד, בלי לחכות.")}</li>
                <li>{t("The $50 plan's usage.", "השימוש של תוכנית ה-50$.")}</li>
                <li>
                  {t(
                    "Upgrade mid-trial and get the full plan straight away.",
                    "משדרגים באמצע ניסיון? מקבלים את התוכנית המלאה מיד."
                  )}
                </li>
                <li>{t("Crypto now. Cards soon.", "קריפטו עכשיו. כרטיסי אשראי בקרוב.")}</li>
              </ul>
              {trialRunning ? (
                <p className="trial__note">
                  {t("Running", "רץ")} · {daysLeft}
                </p>
              ) : null}
              {trialRunning ? null : payOpen ? (
                <a className="button" data-component="button" href="/checkout?plan=trial">
                  {t("Skip the line for $1", "דלגו על התור ב-1$")}
                </a>
              ) : (
                <>
                  <button
                    aria-describedby="pay-closed"
                    className="button"
                    data-component="button"
                    disabled={true}
                    type="button"
                  >
                    {t("Skip the line for $1", "דלגו על התור ב-1$")}
                  </button>
                  <p className="note" id="pay-closed">
                    {t(PAYMENTS_CLOSED.en, PAYMENTS_CLOSED.he)}
                  </p>
                </>
              )}
            </div>
          </section>

          <section
            aria-labelledby="plans-h"
            className="card glass reveal d3"
            data-component="glass-card"
          >
            <div className="card__head">
              <h2 className="card__title" id="plans-h">
                {t("Plans", "התוכניות")}
              </h2>
              <span className="badge">{t("A month each", "לחודש כל אחד")}</span>
            </div>
            <div className="plans">
              {TIERS.map((tier) => {
                const found = tiers.find((entry) => entry.id === tier.id);
                const price = found?.price ?? null;
                const canPay = payOpen && price !== null;
                return (
                  <article
                    aria-labelledby={`plan-${tier.id}`}
                    className="plan"
                    data-component="plan-card"
                    key={tier.id}
                  >
                    <h3 className="plan__price" id={`plan-${tier.id}`}>
                      <span className="plan__amount">
                        {price ? formatPrice(price) : t("OPEN", "פתוח")}
                      </span>{" "}
                      {price === null || isMonthly(price) ? (
                        <span className="plan__per">{t("a month", "לחודש")}</span>
                      ) : null}
                    </h3>
                    {tier.line ? (
                      <p className="plan__line">{t(tier.line.en, tier.line.he)}</p>
                    ) : (
                      <p className="plan__todo">{t("To be announced", "עדיין לא הוכרז")}</p>
                    )}
                    {trialRunning ? (
                      <p className="plan__rule">
                        {t(
                          "Upgrade now and you get the full plan straight away.",
                          "משדרגים עכשיו? מקבלים את התוכנית המלאה מיד."
                        )}
                      </p>
                    ) : null}
                    {canPay && found?.cardReady ? (
                      <a
                        className="button button--small plan__cta"
                        data-component="button"
                        href={`/api/checkout/card?plan=${tier.id}`}
                      >
                        {t("Pay by card", "תשלום בכרטיס")}
                      </a>
                    ) : null}
                    {canPay ? (
                      <a
                        className={
                          found?.cardReady
                            ? "button button--outline button--small plan__cta"
                            : "button button--small plan__cta"
                        }
                        data-component="button"
                        href={`/checkout?plan=${tier.id}`}
                      >
                        {t("Pay with crypto", "תשלום בקריפטו")}
                      </a>
                    ) : (
                      <button
                        aria-describedby={price === null ? "price-open" : "pay-closed-plans"}
                        className="button button--small plan__cta"
                        data-component="button"
                        disabled={true}
                        type="button"
                      >
                        {t("Pay with crypto", "תשלום בקריפטו")}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
            {tiers.some((tier) => tier.price === null) ? (
              <p className="note" id="price-open">
                {t(PRICE_OPEN.en, PRICE_OPEN.he)}
              </p>
            ) : null}
            {!payOpen && tiers.some((tier) => tier.price !== null) ? (
              <p className="note" id="pay-closed-plans">
                {t(PAYMENTS_CLOSED.en, PAYMENTS_CLOSED.he)}
              </p>
            ) : null}
          </section>

          <section
            aria-labelledby="pay-h"
            className="card glass reveal d4"
            data-component="glass-card"
          >
            <div className="card__head">
              <h2 className="card__title" id="pay-h">
                {t("Payment", "תשלום")}
              </h2>
            </div>
            <div className="row">
              <span className="row__label">{t("Method", "אמצעי תשלום")}</span>
              <span className="row__value">
                {cardsLive
                  ? t("Cards and crypto.", "כרטיסים וקריפטו.")
                  : t("Crypto now. Cards soon.", "קריפטו עכשיו. כרטיסי אשראי בקרוב.")}
              </span>
            </div>
            {cardsLive ? null : (
              <div className="row row--stack">
                <p className="row__body" id="cards-note">
                  {t(
                    "Card payments are on the way. Until then, every plan is paid in crypto.",
                    "תשלום בכרטיס בדרך. עד אז, כל תוכנית משולמת בקריפטו."
                  )}
                </p>
                <button
                  aria-describedby="cards-note"
                  aria-disabled="true"
                  className="button button--outline"
                  data-cards-soon={true}
                  data-component="button"
                  data-toast-message={t("Card payments are on the way.", "תשלום בכרטיס בדרך.")}
                  type="button"
                >
                  <span>{t("Coming soon", "בקרוב")}</span>
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
      <SceneEffects kind="shell" />
    </PublicShell>
  );
}
