import "./waiting.css";
import { SceneEffects } from "@/components/noir/shared/SceneEffects";
import { UseCaseField } from "@/components/noir/waiting/UseCaseField";
import { PAYMENTS_CLOSED as CLOSED } from "@/lib/noir/copy";
import { css } from "@/lib/noir/css";
import { type Lang, translator } from "@/lib/noir/lang";
import { APP_ENTRY } from "@/lib/noir/links";

export type WaitingState =
  | "waiting"
  | "seats-full"
  | "approved"
  | "paid-trial"
  | "payment-pending"
  | "payment-failed";

type Props = {
  lang: Lang;
  state: WaitingState;
  /** False while paid plans are closed: the $1 shortcut is shown switched off, with the reason. */
  payOpen: boolean;
  useCase: string;
};

/** O-08 · Waiting for approval (DESIGN.md screen map: /waiting). */
export function WaitingScreen({ lang, state, payOpen, useCase }: Props) {
  const t = translator(lang);
  const he = lang === "he";
  const is = (names: string) => names.split(" ").includes(state);
  return (
    <>
      <div className="site">
        <header className="masthead" data-component="masthead">
          <div className="masthead__top">
            <span>{t("Vol. I · The waiting room", "גיליון א׳ · חדר ההמתנה")}</span>{" "}
            <form method="get" style={css({ display: "contents" })}>
              <button
                className="lang-toggle"
                type="submit"
                name="lang"
                value={he ? "en" : "he"}
                lang={he ? "en" : "he"}
              >
                {he ? "English" : "עברית"}
              </button>
            </form>
          </div>
          <a
            className="masthead__brand"
            href="/"
            aria-label={t("OmniAgent home", "OmniAgent, דף הבית")}
          >
            <svg className="masthead__mark" viewBox="0 0 34 34" aria-hidden="true">
              <circle cx="17" cy="17" r="16" fill="none" stroke="currentColor" />
              <path d="M8 15h18l-2-4c-1-2-3-3-7-3s-6 1-7 3z" fill="currentColor" />
              <rect x="6" y="15" width="22" height="2.4" rx="1.2" fill="currentColor" />
              <path
                d="M11 22c2 2 4 3 6 3s4-1 6-3"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>{" "}
            <span className="masthead__word" lang="en">
              Omni
              <i>Agent</i>
            </span>
          </a>
          <div className="masthead__rules" />
        </header>
        <main
          data-screen="S05"
          data-current-state={state}
          data-default-state="waiting"
          className="wait"
        >
          <figure className="scene" data-component="plate">
            <img
              className="scene__img"
              src="/noir/painting-waiting-room.jpg"
              alt={t(
                "Black-and-white oil painting of a waiting room.",
                "ציור שמן בשחור-לבן של חדר ההמתנה."
              )}
              width={1400}
              height={1875}
            />
            <div className="scene__wash" aria-hidden="true" />
            <div className="scene__dots" aria-hidden="true" />
            <div className="scene__blinds" aria-hidden="true" />
            <div className="scene__light" aria-hidden="true" />
            <div className="scene__vignette" aria-hidden="true" />
            <div className="scene__grain" aria-hidden="true" />
            <figcaption className="scene__caption">
              {t("Fig. 2: The door's shut. For now.", "איור 2: הדלת סגורה. בינתיים.")}
            </figcaption>
          </figure>
          <p className="scene__word" aria-hidden="true">
            QUEUE
          </p>
          <div className="scene__shafts" aria-hidden="true" />
          <div className="wait__cards">
            <section
              className="wait__status glass reveal"
              data-component="glass-card"
              aria-live="polite"
            >
              <aside className="float-chip" data-component="chip" aria-hidden="true">
                <span className="float-chip__v">
                  {t("Vol. I · The waiting room", "גיליון א׳ · חדר ההמתנה")}
                </span>
              </aside>
              {is("waiting") ? (
                <div data-state="waiting" className="is-current">
                  <p className="kicker">
                    {t("Free beta · hand-picked", "בטא חינמית · בבחירה אישית")}
                  </p>
                  <h1 className="display">
                    <span>{t("You're in the queue.", "אתם בתור.")}</span>{" "}
                    <em>{t("Give us a minute.", "תנו לנו רגע.")}</em>
                  </h1>
                  <p className="lede">
                    {t(
                      "We hand-pick every beta seat. We'll email you the moment you're in.",
                      "אנחנו בוחרים כל מקום בבטא ביד. נשלח לכם מייל ברגע שתיכנסו."
                    )}
                  </p>
                  <UseCaseField
                    initial={useCase}
                    label={t(
                      "What would you use it for? (optional)",
                      "למה אתם רוצים את זה? (לא חובה)"
                    )}
                    placeholder={t("Research, writing, red-teaming…", "מחקר, כתיבה, בדיקות חוסן…")}
                  />
                </div>
              ) : null}
              {is("seats-full") ? (
                <div data-state="seats-full" className="is-current">
                  <p className="kicker">{t("Free beta · full house", "בטא חינמית · מלאה")}</p>
                  <h1 className="display">
                    <span>{t("All 30 free seats are taken.", "כל 30 המקומות תפוסים.")}</span>
                  </h1>
                  <p className="lede">
                    {t(
                      "You're on the waitlist. When a seat opens, we'll email you.",
                      "אתם ברשימת ההמתנה. כשמקום יתפנה, נשלח לכם מייל."
                    )}
                  </p>
                </div>
              ) : null}
              {is("approved") ? (
                <div data-state="approved" className="is-current">
                  <div className="alert alert--success" role="status">
                    <span className="alert__icon" aria-hidden="true">
                      ✓
                    </span>
                    <span>
                      {t(
                        "You're in. Beta seat, full plan, on us.",
                        "נכנסתם. מקום בבטא, תוכנית מלאה, עלינו."
                      )}
                    </span>
                  </div>
                  {APP_ENTRY ? (
                    <a className="button" href={APP_ENTRY}>
                      {t("Open the case", "פתחו את התיק")}
                    </a>
                  ) : null}
                </div>
              ) : null}
              {is("paid-trial") ? (
                <div data-state="paid-trial" className="is-current">
                  <div className="alert alert--success" role="status">
                    <span className="alert__icon" aria-hidden="true">
                      ✓
                    </span>
                    <span>
                      {t(
                        "Paid. Your ten days on the $50 plan start now.",
                        "התשלום התקבל. עשרה ימים על תוכנית ה-50$ מתחילים עכשיו."
                      )}
                    </span>
                  </div>
                  {APP_ENTRY ? (
                    <a className="button" href={APP_ENTRY}>
                      {t("Open the case", "פתחו את התיק")}
                    </a>
                  ) : null}
                </div>
              ) : null}
              {is("payment-pending") ? (
                <div data-state="payment-pending" className="is-current">
                  <div className="alert alert--info" role="status">
                    <span className="alert__icon" aria-hidden="true">
                      i
                    </span>
                    <span>
                      {t(
                        "Waiting for your payment to confirm. This can take a few minutes.",
                        "ממתינים לאישור התשלום. זה יכול לקחת כמה דקות."
                      )}
                    </span>
                  </div>
                </div>
              ) : null}
              {is("payment-failed") ? (
                <div data-state="payment-failed" className="is-current">
                  <div className="alert alert--danger" role="alert">
                    <span className="alert__icon" aria-hidden="true">
                      !
                    </span>
                    <span>
                      {t("That payment didn't go through. Try again.", "התשלום לא עבר. נסו שוב.")}
                    </span>
                  </div>
                  <a className="button" href="/checkout?plan=trial" data-component="button">
                    {t("Try again", "נסו שוב")}
                  </a>
                </div>
              ) : null}
            </section>
            {is("waiting seats-full") ? (
              <section
                className="skip plan-card glass reveal delay-1 is-current"
                data-component="plan-card"
                data-state="waiting seats-full"
                aria-labelledby="skip-title"
              >
                <p className="kicker">{t("Can't wait?", "לא רוצים לחכות?")}</p>
                <p className="plan-card__price" id="skip-title" lang="en">
                  {"$1 "}
                  <small>{t("for 10 days", "ל-10 ימים")}</small>
                </p>
                <ul className="skip__facts">
                  <li>{t("In today, no waiting for approval", "נכנסים היום, בלי לחכות לאישור")}</li>
                  <li>{t("The $50 plan's usage", "השימוש של תוכנית ה-50$ לחודש")}</li>
                  <li>
                    {t(
                      "Upgrade mid-trial and get the full plan straight away",
                      "משדרגים באמצע? מקבלים את התוכנית המלאה מיד"
                    )}
                  </li>
                  <li>{t("Crypto now. Cards soon.", "קריפטו עכשיו. כרטיסי אשראי בקרוב.")}</li>
                </ul>
                <div className="skip__actions">
                  {payOpen ? (
                    <a className="button" data-component="button" href="/checkout?plan=trial">
                      {t("Skip the line for $1", "דלגו על התור ב-1$")}
                    </a>
                  ) : (
                    <button
                      aria-describedby="skip-closed"
                      className="button"
                      data-component="button"
                      disabled={true}
                      type="button"
                    >
                      {t("Skip the line for $1", "דלגו על התור ב-1$")}
                    </button>
                  )}
                  <a className="button button--outline" data-component="button" href="/waiting">
                    {t("I'll wait", "אני אחכה")}
                  </a>
                </div>
                {payOpen ? null : (
                  <p className="note" id="skip-closed">
                    {t(CLOSED.en, CLOSED.he)}
                  </p>
                )}
              </section>
            ) : null}
          </div>
        </main>
        <footer className="foot" data-component="footer">
          <span>
            {t("OmniAgent. Open source under GPL-3.0.", "OmniAgent. קוד פתוח תחת GPL-3.0.")}
          </span>
          <nav className="foot__links" aria-label={t("Legal pages", "דפי תנאים")}>
            <a href="/terms">{t("Terms", "תנאים")}</a>{" "}
            <a href="/privacy">{t("Privacy", "פרטיות")}</a>{" "}
            <a href="/cookies">{t("Cookies", "עוגיות")}</a>
          </nav>
          <i>
            {t(
              "— Liberty Leary, private eye. For hire. Not for judging.",
              "— ליברטי ליארי, בלש פרטי. להזמנה. לא לשיפוט."
            )}
          </i>
        </footer>
      </div>
      <SceneEffects kind="waiting" />
    </>
  );
}
