"use client";

import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { showToast } from "@/components/noir/shared/ToastHost";
import { COIN_TOO_SMALL, JOIN_TOO_MANY, PAYMENTS_CLOSED, PICK_COIN } from "@/lib/noir/copy";
import type { Lang } from "@/lib/noir/lang";
import { APP_ENTRY } from "@/lib/noir/links";
import { COINS, type CoinId, coinById, coinName } from "@/lib/payments/coins";
import type { OrderView } from "@/lib/payments/view";

type Props = {
  lang: Lang;
  plan: string;
  /** False while paid plans are closed: no coin can be picked and the reason is shown. */
  payOpen: boolean;
  /** An order this browser already started, if any. */
  initial: OrderView | null;
  /** Design review only: show this state as drawn, without talking to the server. */
  review: OrderView["state"] | "processor-down" | null;
};

type Hint = "too-small" | "rate" | null;

const POLL_MS = 10_000;

function minutesLeft(expiresAt: number | null, now: number): number | null {
  if (expiresAt === null) {
    return null;
  }
  return Math.max(0, Math.ceil((expiresAt - now) / 60_000));
}

/**
 * The paying part of the checkout screen (O-24): pick a coin, get the exact
 * amount and address from NOWPayments, then follow the order's real state.
 * Nothing here is sample data; before a coin is picked there is no address.
 */
export function CheckoutFlow({ lang, plan, payOpen, initial, review }: Props) {
  const he = lang === "he";
  const t = useCallback((en: string, heText: string) => (he ? heText : en), [he]);

  const [order, setOrder] = useState<OrderView | null>(initial);
  const [sent, setSent] = useState(initial !== null && initial.state !== "awaiting-payment");
  const [busy, setBusy] = useState<CoinId | null>(null);
  const [down, setDown] = useState(review === "processor-down");
  const [hint, setHint] = useState<Hint>(null);
  const [now, setNow] = useState(() => Date.now());
  const coinButtons = useRef<Array<HTMLButtonElement | null>>([]);

  const live = review === null;
  const reviewState = review && review !== "processor-down" ? review : null;
  const serverState = reviewState ?? order?.state ?? "summary";
  // "I've sent it" only changes what this screen says; the order's real state comes from the server.
  const state = serverState === "awaiting-payment" && !sent ? "summary" : serverState;
  const coin = coinById(order?.coin);
  const inFlight =
    order !== null && ["awaiting-payment", "confirming", "underpaid"].includes(order.state);

  useEffect(() => {
    if (!(live && inFlight && order)) {
      return;
    }
    const id = order.id;
    // An answer that lands after "start again" or a new coin must not bring the old order back.
    let cancelled = false;
    const tick = window.setInterval(async () => {
      setNow(Date.now());
      try {
        const response = await fetch(`/api/checkout/status?order=${id}`, { cache: "no-store" });
        const result = (await response.json()) as { ok?: boolean; order?: OrderView };
        if (!cancelled && result.ok && result.order) {
          setOrder(result.order);
        }
      } catch {
        // Keep the last known state; the next tick asks again.
      }
    }, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(tick);
    };
  }, [live, inFlight, order]);

  async function pick(next: CoinId) {
    if (!(live && payOpen) || busy) {
      return;
    }
    setBusy(next);
    setHint(null);
    try {
      const response = await fetch("/api/checkout/crypto", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan, coin: next }),
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        order?: OrderView;
        error?: string;
      } | null;
      if (response.ok && result?.ok && result.order) {
        setOrder(result.order);
        setSent(false);
        setNow(Date.now());
        window.history.replaceState(null, "", `/checkout?plan=${plan}&order=${result.order.id}`);
      } else if (result?.error === "too-small") {
        setHint("too-small");
      } else if (result?.error === "rate") {
        setHint("rate");
      } else {
        setDown(true);
      }
    } catch {
      setDown(true);
    }
    setBusy(null);
  }

  function onCoinKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    coinButtons.current[(index + step + COINS.length) % COINS.length]?.focus();
  }

  async function copyAddress() {
    if (!order?.address) {
      return;
    }
    try {
      await navigator.clipboard.writeText(order.address);
      showToast(t("Address copied.", "הכתובת הועתקה."));
    } catch {
      // No clipboard access: the address stays on screen to copy by hand.
    }
  }

  function restart() {
    setOrder(null);
    setSent(false);
    setDown(false);
    setHint(null);
    window.history.replaceState(null, "", `/checkout?plan=${plan}`);
  }

  if (!payOpen) {
    return (
      <section
        aria-labelledby="status-h"
        className="card glass reveal d2"
        data-component="glass-card"
      >
        <div className="card__head">
          <h2 className="card__title" id="status-h">
            {t("Status", "מצב")}
          </h2>
        </div>
        <div className="row row--stack">
          <p className="alert alert--info" role="status">
            <span aria-hidden="true" className="alert__icon">
              i
            </span>
            <span>{t(PAYMENTS_CLOSED.en, PAYMENTS_CLOSED.he)}</span>
          </p>
          <a className="button" data-component="button" href="/#join">
            {t("Join the beta", "הצטרפו לבטא")}
          </a>
        </div>
      </section>
    );
  }

  const amountText =
    order?.amount !== null && order?.amount !== undefined && coin
      ? `${order.amount} ${coinName(coin)}`
      : null;
  const left = minutesLeft(order?.expiresAt ?? null, now);
  const showInstructions =
    !down && ["summary", "awaiting-payment", "confirming", "underpaid"].includes(state);

  return (
    <>
      {showInstructions ? (
        <section
          aria-labelledby="pay-h"
          className="card glass reveal d2"
          data-component="glass-card"
        >
          <div className="card__head">
            <h2 className="card__title" id="pay-h">
              {t("Payment instructions", "הוראות תשלום")}
            </h2>
          </div>
          <p className="kicker">{t("Coin", "מטבע")}</p>
          <div
            aria-label={t("Coin", "מטבע")}
            className="coins"
            data-component="radio-group"
            role="radiogroup"
          >
            {COINS.map((entry, index) => (
              <button
                aria-checked={order?.coin === entry.id}
                className="coin"
                data-coin={entry.label}
                disabled={busy !== null || (order !== null && order.coin !== entry.id && sent)}
                key={entry.id}
                onClick={() => pick(entry.id)}
                onKeyDown={(event) => onCoinKey(event, index)}
                ref={(node) => {
                  coinButtons.current[index] = node;
                }}
                role="radio"
                type="button"
              >
                {entry.label}
              </button>
            ))}
          </div>
          {amountText && order?.address ? (
            <>
              <p className="exact" data-exact={true}>
                {t(
                  `Send exactly ${amountText} to this address.`,
                  `שלחו בדיוק ${amountText} לכתובת הזו.`
                )}
              </p>
              <div className="row">
                <span className="row__label">{t("Amount", "סכום")}</span>
                <span className="row__value row__value--mono" data-amount={true}>
                  {amountText}
                </span>
              </div>
              <div className="row row--stack">
                <span className="row__label">{t("Address", "כתובת")}</span>
                <code className="address" data-address={true} data-component="code-block">
                  {order.address}
                </code>
                <button
                  className="button button--outline button--small"
                  data-component="button"
                  onClick={copyAddress}
                  type="button"
                >
                  {t("Copy address", "העתקת הכתובת")}
                </button>
              </div>
              {left === null ? null : (
                <div className="row">
                  <span className="row__label">{t("Order expires in", "ההזמנה פגה בעוד")}</span>
                  <span className="row__value row__value--mono" data-countdown={true} role="timer">
                    {t(`${left} min`, `${left} דק׳`)}
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="exact" data-exact={true}>
              {t(PICK_COIN.en, PICK_COIN.he)}
            </p>
          )}
          {hint === "too-small" ? (
            <p className="alert alert--warn" role="alert">
              <span aria-hidden="true" className="alert__icon">
                !
              </span>
              <span>{t(COIN_TOO_SMALL.en, COIN_TOO_SMALL.he)}</span>
            </p>
          ) : null}
          {hint === "rate" ? (
            <p className="alert alert--warn" role="alert">
              <span aria-hidden="true" className="alert__icon">
                !
              </span>
              <span>{t(JOIN_TOO_MANY.en, JOIN_TOO_MANY.he)}</span>
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Until a coin is picked there is no order, so there is no status to show. */}
      {down || order || reviewState ? (
        <section
          aria-labelledby="status-h"
          className="card glass reveal d3"
          data-component="glass-card"
        >
          <div className="card__head">
            <h2 className="card__title" id="status-h">
              {t("Status", "מצב")}
            </h2>
          </div>

          {down ? (
            <div className="is-current" data-state="processor-down">
              <p className="alert alert--danger" role="alert">
                <span aria-hidden="true" className="alert__icon">
                  !
                </span>
                <span>
                  {t(
                    "Crypto checkout is down. Try again soon.",
                    "תשלום הקריפטו מושבת. נסו שוב אחר כך."
                  )}
                </span>
              </p>
              <button className="button" data-component="button" onClick={restart} type="button">
                {t("Try again", "נסו שוב")}
              </button>
            </div>
          ) : null}

          {!down && state === "summary" ? (
            <div className="is-current" data-state="summary">
              <p className="row__body">
                {t(
                  "Send the exact amount to the address above.",
                  "שלחו את הסכום המדויק לכתובת שלמעלה."
                )}
              </p>
              <div aria-hidden="true" className="steps">
                <span className="steps__dot" />
                <span className="steps__dot" />
              </div>
              <button
                className="button"
                data-component="button"
                disabled={!(order?.address || reviewState)}
                onClick={() => setSent(true)}
                type="button"
              >
                {t("I've sent it", "שלחתי")}
              </button>
            </div>
          ) : null}

          {!down && state === "awaiting-payment" ? (
            <div className="is-current" data-state="awaiting-payment">
              <p className="row__body">{t("Waiting for payment.", "ממתינים לתשלום.")}</p>
              <div aria-hidden="true" className="steps">
                <span className="steps__dot" />
                <span className="steps__dot" />
              </div>
            </div>
          ) : null}

          {!down && state === "confirming" ? (
            <div className="is-current" data-state="confirming">
              <p className="row__body">{t("Waiting for confirmations.", "ממתינים לאישורים.")}</p>
              <div aria-hidden="true" className="steps">
                <span className="steps__dot is-done" />
                <span className="steps__dot" />
              </div>
            </div>
          ) : null}

          {!down && state === "success" ? (
            <div className="is-current" data-state="success">
              <p className="alert alert--success" role="status">
                <span aria-hidden="true" className="alert__icon">
                  ✓
                </span>
                <span>
                  {plan === "trial"
                    ? t("You're in. Trial active for 10 days.", "אתם בפנים. ניסיון פעיל ל-10 ימים.")
                    : t("Payment received. Your plan is active.", "התשלום התקבל. התוכנית שלכם פעילה.")}
                </span>
              </p>
              {APP_ENTRY ? (
                <a className="button" data-component="button" href={APP_ENTRY}>
                  {t("Open the case", "פתיחת התיק")}
                </a>
              ) : null}
            </div>
          ) : null}

          {!down && state === "expired" ? (
            <div className="is-current" data-state="expired">
              <p className="alert alert--danger" role="alert">
                <span aria-hidden="true" className="alert__icon">
                  !
                </span>
                <span>
                  {t(
                    "The payment didn't arrive in time. Start again.",
                    "התשלום לא הגיע בזמן. מתחילים מחדש."
                  )}
                </span>
              </p>
              <button className="button" data-component="button" onClick={restart} type="button">
                {t("Start again", "להתחיל מחדש")}
              </button>
            </div>
          ) : null}

          {!down && state === "underpaid" ? (
            <div className="is-current" data-state="underpaid">
              <p className="alert alert--warn" role="alert">
                <span aria-hidden="true" className="alert__icon">
                  !
                </span>
                <span>
                  {t(
                    "We received less than needed. Send the rest to the same address.",
                    "קיבלנו פחות ממה שצריך. שלחו את השאר לאותה כתובת."
                  )}
                </span>
              </p>
              <button
                className="button button--outline button--small"
                data-component="button"
                onClick={copyAddress}
                type="button"
              >
                {t("Copy address", "העתקת הכתובת")}
              </button>
            </div>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
