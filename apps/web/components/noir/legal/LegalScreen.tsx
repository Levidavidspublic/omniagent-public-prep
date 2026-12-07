import "./legal.css";
import type { ReactNode } from "react";
import { LegalEffects } from "@/components/noir/legal/LegalEffects";
import { type Lang, translator } from "@/lib/noir/lang";

export type LegalPage = "terms" | "privacy" | "cookies";

const TITLES: Record<LegalPage, Record<Lang, ReactNode>> = {
  terms: {
    en: (
      <>
        Terms, in <em>plain</em> words
      </>
    ),
    he: (
      <>
        תנאים, במילים <em>פשוטות</em>
      </>
    ),
  },
  privacy: {
    en: (
      <>
        Privacy, without the <em>fog</em>
      </>
    ),
    he: (
      <>
        פרטיות, בלי <em>ערפל</em>
      </>
    ),
  },
  cookies: {
    en: (
      <>
        Cookies, the <em>short</em> list
      </>
    ),
    he: (
      <>
        עוגיות, הרשימה ה<em>קצרה</em>
      </>
    ),
  },
};

export const LEGAL_LABELS: Record<LegalPage, Record<Lang, string>> = {
  terms: { en: "Terms", he: "תנאים" },
  privacy: { en: "Privacy", he: "פרטיות" },
  cookies: { en: "Cookies", he: "עוגיות" },
};

/** O-02, O-03, O-04 · Terms, Privacy, Cookies: one template, one page per route. */
export function LegalScreen({ lang, page }: { lang: Lang; page: LegalPage }) {
  const t = translator(lang);
  const he = lang === "he";
  const is = (names: string) => names.split(" ").includes(page);
  return (
    <>
      <div className="site">
        <header className="mast" data-component="masthead">
          <div className="mast-top">
            <span>
              <span>{t("Vol. I · No. 1", "גיליון א׳ · מס׳ 1")}</span>
            </span>{" "}
            <span>
              <span>{t("Terms · Privacy · Cookies", "תנאים · פרטיות · עוגיות")}</span>
            </span>{" "}
            <span>omniagent1.dev</span>
          </div>
          <div className="brand">
            <svg viewBox="0 0 34 34" aria-hidden="true">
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
            <b>
              Omni
              <i>Agent</i>
            </b>
          </div>
          <div className="rules" />
          <div className="navrow">
            <nav aria-label="Legal pages">
              <a
                href="/terms"
                aria-current={page === "terms" ? "page" : undefined}
                data-page-link="terms"
              >
                <span>{t("Terms", "תנאים")}</span>
              </a>{" "}
              <a
                href="/privacy"
                aria-current={page === "privacy" ? "page" : undefined}
                data-page-link="privacy"
              >
                <span>{t("Privacy", "פרטיות")}</span>
              </a>{" "}
              <a
                href="/cookies"
                aria-current={page === "cookies" ? "page" : undefined}
                data-page-link="cookies"
              >
                <span>{t("Cookies", "עוגיות")}</span>
              </a>
            </nav>
            <a className="button button--small" href="/">
              <span>{t("Join the beta", "הצטרפו לבטא")}</span>
            </a>
          </div>
        </header>
        <main
          data-screen="S02"
          data-current-state={page}
          data-default-state="terms"
          className="legal"
        >
          <div className="legal__bg" aria-hidden="true" />
          <span className="legal__shafts" aria-hidden="true" />
          {is("terms") ? (
            <p className="scene__word is-current" data-state="terms" aria-hidden="true">
              {t("TERMS", "תנאים")}
            </p>
          ) : null}
          {is("privacy") ? (
            <p className="scene__word is-current" data-state="privacy" aria-hidden="true">
              {t("PRIVACY", "פרטיות")}
            </p>
          ) : null}
          {is("cookies") ? (
            <p className="scene__word is-current" data-state="cookies" aria-hidden="true">
              {t("COOKIES", "עוגיות")}
            </p>
          ) : null}
          <div className="legal__band" data-component="banner">
            <p className="alert alert--warn" role="note">
              <span className="alert__icon" aria-hidden="true">
                !
              </span>{" "}
              <span>
                {t(
                  "Draft for a lawyer. Not yet legal advice.",
                  "טיוטה לעורך דין. עדיין לא ייעוץ משפטי."
                )}
              </span>
            </p>
          </div>
          <div className="legal__intro">
            <div className="legal__head">
              <div>
                <h1 className="display" id="legal-title">
                  {TITLES[page][lang]}
                </h1>
                <p className="legal__note-he">הגרסה בעברית בדרך. האנגלית היא הקובעת.</p>
              </div>
              <div
                className="lang-switch"
                role="group"
                aria-label={t("Language", "שפה")}
                data-component="language-switch"
              >
                <form className="lang-form" method="get">
                  <button
                    aria-pressed={!he}
                    className="lang-switch__opt"
                    data-lang-set="en"
                    name="lang"
                    type="submit"
                    value="en"
                  >
                    EN
                  </button>{" "}
                  <button
                    aria-pressed={he}
                    className="lang-switch__opt"
                    data-lang-set="he"
                    name="lang"
                    type="submit"
                    value="he"
                  >
                    HE
                  </button>
                </form>
              </div>
            </div>
            <p className="legal__chip glass" data-component="chip" aria-hidden="true">
              {t("Vol. I · No. 1", "גיליון א׳ · מס׳ 1")}
            </p>
          </div>
          {is("terms") ? (
            <nav
              className="legal__toc is-current"
              data-state="terms"
              data-component="toc"
              aria-label={t("Contents", "תוכן העניינים")}
            >
              <details open={true}>
                <summary>{t("Contents", "תוכן העניינים")}</summary>
                <ol>
                  <li>
                    <a href="#terms-1">
                      <span>{t("Who can use OmniAgent", "מי יכול להשתמש ב-OmniAgent")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#terms-2">
                      <span>{t("The four hard lines", "ארבעה קווים קשיחים")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#terms-3">
                      <span>{t("Your content and the promise", "התוכן שלך וההבטחה")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#terms-4">
                      <span>{t("Beta seats and the $1 trial", "מקומות בטא והניסיון של $1")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#terms-5">
                      <span>{t("Payments", "תשלומים")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#terms-6">
                      <span>{t("Open source", "קוד פתוח")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#terms-7">
                      <span>{t("Ending your account", "סיום החשבון")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#terms-8">
                      <span>{t("Changes", "שינויים")}</span>
                    </a>
                  </li>
                </ol>
              </details>
            </nav>
          ) : null}
          {is("terms") ? (
            <div
              className="legal__col is-current"
              data-state="terms"
              data-component="legal-sections"
            >
              <h2 id="terms-1">
                <span className="num">1</span>
                <span className="legal__title">
                  {t("Who can use OmniAgent", "מי יכול להשתמש ב-OmniAgent")}
                </span>
                <span className="meta">{t("18 or older.", "18 ומעלה.")}</span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
              <h2 id="terms-2">
                <span className="num">2</span>
                <span className="legal__title">
                  {t("The four hard lines", "ארבעה קווים קשיחים")}
                </span>
                <span className="meta">
                  {t(
                    "No minors, no sex about real people, no self-harm methods, nothing illegal.",
                    "אין קטינים, אין מין על אנשים אמיתיים, אין שיטות לפגיעה עצמית, אין דבר לא חוקי."
                  )}
                </span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
              <h2 id="terms-3">
                <span className="num">3</span>
                <span className="legal__title">
                  {t("Your content and the promise", "התוכן שלך וההבטחה")}
                </span>
                <span className="meta">
                  {t("We never train on your chats.", "אנחנו לא מאמנים מודלים על השיחות שלך.")}
                </span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
              <h2 id="terms-4">
                <span className="num">4</span>
                <span className="legal__title">
                  {t("Beta seats and the $1 trial", "מקומות בטא והניסיון של $1")}
                </span>
                <span className="meta">
                  {t(
                    "The beta is free and hand-picked: 30 seats. The $1 trial skips the wait — ten days on the $50 plan.",
                    "הבטא חינמית ובבחירה אישית: 30 מקומות. ניסיון ה-$1 עוקף את התור — עשרה ימים על תוכנית ה-$50."
                  )}
                </span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
              <h2 id="terms-5">
                <span className="num">5</span>
                <span className="legal__title">{t("Payments", "תשלומים")}</span>
                <span className="meta">
                  {t("Crypto now. Cards soon.", "קריפטו עכשיו. כרטיסים בקרוב.")}
                </span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
              <h2 id="terms-6">
                <span className="num">6</span>
                <span className="legal__title">{t("Open source", "קוד פתוח")}</span>
                <span className="meta">{t("GPL-3.0.", "GPL-3.0.")}</span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
              <h2 id="terms-7">
                <span className="num">7</span>
                <span className="legal__title">{t("Ending your account", "סיום החשבון")}</span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
              <h2 id="terms-8">
                <span className="num">8</span>
                <span className="legal__title">{t("Changes", "שינויים")}</span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — text to come from a lawyer.", "פתוח — הטקסט יגיע מעורך דין.")}
              </p>
            </div>
          ) : null}
          {is("terms") ? (
            <figure
              className="plate plate--scene is-current"
              data-state="terms"
              data-component="plate"
            >
              <img
                className="plate__img"
                src="/noir/painting-typewriter.jpg"
                width={1400}
                height={1875}
                alt={t(
                  "A vintage typewriter with a blank sheet, a fountain pen and a stamp on a desk, painted in black and white.",
                  "מכונת כתיבה וינטג׳ עם דף ריק, עט נובע וחותמת על שולחן, בציור שחור־לבן."
                )}
              />{" "}
              <span className="scene__wash" /> <span className="scene__dots" />{" "}
              <span className="scene__blinds" /> <span className="scene__light" />{" "}
              <span className="scene__vignette" /> <span className="scene__grain" />
              <figcaption className="plate__caption">
                {t("Fig. 1: The small print, signed.", "איור 1: האותיות הקטנות, חתומות.")}
              </figcaption>
            </figure>
          ) : null}
          {is("privacy") ? (
            <nav
              className="legal__toc is-current"
              data-state="privacy"
              data-component="toc"
              aria-label={t("Contents", "תוכן העניינים")}
            >
              <details open={true}>
                <summary>{t("Contents", "תוכן העניינים")}</summary>
                <ol>
                  <li>
                    <a href="#privacy-1">
                      <span>{t("What we keep", "מה אנחנו שומרים")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#privacy-2">
                      <span>{t("What we never do", "מה שאנחנו לעולם לא עושים")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#privacy-3">
                      <span>{t("Memory controls", "שליטה בזיכרון")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#privacy-4">
                      <span>{t("Block events", "אירועי חסימה")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#privacy-5">
                      <span>{t("Providers", "ספקים")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#privacy-6">
                      <span>{t("Deleting your account", "מחיקת החשבון")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#privacy-7">
                      <span>{t("Contact", "יצירת קשר")}</span>
                    </a>
                  </li>
                </ol>
              </details>
            </nav>
          ) : null}
          {is("privacy") ? (
            <div
              className="legal__col is-current"
              data-state="privacy"
              data-component="legal-sections"
            >
              <h2 id="privacy-1">
                <span className="num">1</span>
                <span className="legal__title">{t("What we keep", "מה אנחנו שומרים")}</span>
              </h2>
              <p dir="auto">
                {t(
                  "Your account email. Your chats. The memory you can see, and the memory you can delete.",
                  "המייל שלך. השיחות שלך. הזיכרון שאתה רואה, והזיכרון שאתה יכול למחוק."
                )}
              </p>
              <h2 id="privacy-2">
                <span className="num">2</span>
                <span className="legal__title">
                  {t("What we never do", "מה שאנחנו לעולם לא עושים")}
                </span>
              </h2>
              <p dir="auto">
                {t("We never train on your chats.", "אנחנו לא מאמנים מודלים על השיחות שלך.")}
              </p>
              <p dir="auto">
                {t(
                  "Not by default, not by opt-in, not ever.",
                  "לא כברירת מחדל, לא אם ביקשת, ולא אף פעם."
                )}
              </p>
              <h2 id="privacy-3">
                <span className="num">3</span>
                <span className="legal__title">{t("Memory controls", "שליטה בזיכרון")}</span>
              </h2>
              <p dir="auto">
                {t(
                  "Forget one memory. Forget all of them. Export what we hold.",
                  "לשכוח זיכרון אחד. לשכוח את כולם. לייצא את מה שיש לנו."
                )}
              </p>
              <h2 id="privacy-4">
                <span className="num">4</span>
                <span className="legal__title">{t("Block events", "אירועי חסימה")}</span>
              </h2>
              <p dir="auto">
                {t(
                  "When a reply is blocked, we keep the code and the time. Never the text that triggered it.",
                  "כשתשובה נחסמת, אנחנו שומרים את הקוד ואת השעה. לעולם לא את הטקסט שהפעיל אותה."
                )}
              </p>
              <h2 id="privacy-5">
                <span className="num">5</span>
                <span className="legal__title">{t("Providers", "ספקים")}</span>
              </h2>
              <p className="legal__open" dir="auto">
                {t(
                  "OPEN — the list of text and media providers is not published until the model spreadsheet is signed off.",
                  "פתוח — רשימת ספקי הטקסט והמדיה לא מתפרסמת עד שגיליון המודלים יאושר."
                )}
              </p>
              <h2 id="privacy-6">
                <span className="num">6</span>
                <span className="legal__title">{t("Deleting your account", "מחיקת החשבון")}</span>
              </h2>
              <p className="legal__open" dir="auto">
                {t("OPEN — the steps come from a lawyer.", "פתוח — השלבים מגיעים מעורך דין.")}
              </p>
              <h2 id="privacy-7">
                <span className="num">7</span>
                <span className="legal__title">{t("Contact", "יצירת קשר")}</span>
              </h2>
              <p className="legal__open" dir="auto">
                {t(
                  "OPEN — no contact address is published yet.",
                  "פתוח — כתובת יצירת קשר עדיין לא פורסמה."
                )}
              </p>
            </div>
          ) : null}
          {is("privacy") ? (
            <figure
              className="plate plate--scene is-current"
              data-state="privacy"
              data-component="plate"
            >
              <img
                className="plate__img"
                src="/noir/painting-locked-drawer.jpg"
                width={1400}
                height={1875}
                alt={t(
                  "A locked filing drawer with one card sticking out, painted in black and white.",
                  "מגירת תיקים נעולה, עם כרטיס אחד בולט, בציור שחור־לבן."
                )}
              />{" "}
              <span className="scene__wash" /> <span className="scene__dots" />{" "}
              <span className="scene__blinds" /> <span className="scene__light" />{" "}
              <span className="scene__vignette" /> <span className="scene__grain" />
              <figcaption className="plate__caption">
                {t("Fig. 2: Your file, in its drawer.", "איור 2: התיק שלך, במגירה.")}
              </figcaption>
            </figure>
          ) : null}
          {is("cookies") ? (
            <nav
              className="legal__toc is-current"
              data-state="cookies"
              data-component="toc"
              aria-label={t("Contents", "תוכן העניינים")}
            >
              <details open={true}>
                <summary>{t("Contents", "תוכן העניינים")}</summary>
                <ol>
                  <li>
                    <a href="#cookies-1">
                      <span>{t("The one session cookie", "עוגיית ההפעלה היחידה")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#cookies-2">
                      <span>{t("Language choice", "בחירת השפה")}</span>
                    </a>
                  </li>
                  <li>
                    <a href="#cookies-3">
                      <span>{t("What we do not use", "מה אנחנו לא משתמשים בו")}</span>
                    </a>
                  </li>
                </ol>
              </details>
            </nav>
          ) : null}
          {is("cookies") ? (
            <div
              className="legal__col is-current"
              data-state="cookies"
              data-component="legal-sections"
            >
              <h2 id="cookies-1">
                <span className="num">1</span>
                <span className="legal__title">
                  {t("The one session cookie", "עוגיית ההפעלה היחידה")}
                </span>
              </h2>
              <p dir="auto">
                {t(
                  "One cookie, set when you sign in, so the site knows you are you.",
                  "עוגיה אחת, שנכנסת איתה, כדי שהאתר ידע שאתה אתה."
                )}
              </p>
              <p className="legal__open" dir="auto">
                {t(
                  "OPEN — to be checked against the code before publishing.",
                  "פתוח — יש לבדוק מול הקוד לפני הפרסום."
                )}
              </p>
              <h2 id="cookies-2">
                <span className="num">2</span>
                <span className="legal__title">{t("Language choice", "בחירת השפה")}</span>
              </h2>
              <p dir="auto">
                {t(
                  "If you switch to Hebrew, we keep that choice, so the site opens in Hebrew next time.",
                  "אם עברתם לעברית, אנחנו זוכרים את זה, כדי שהאתר ייפתח בעברית."
                )}
              </p>
              <h2 id="cookies-3">
                <span className="num">3</span>
                <span className="legal__title">
                  {t("What we do not use", "מה אנחנו לא משתמשים בו")}
                </span>
              </h2>
              <p dir="auto">
                {t(
                  "No advertising trackers, and no analytics cookies — unless we add them, which is still OPEN.",
                  "אין רודפי פרסום, ואין עוגיות ניתוח — אלא אם נוסיף, וזה עדיין פתוח."
                )}
              </p>
            </div>
          ) : null}
          {is("cookies") ? (
            <figure
              className="plate plate--scene is-current"
              data-state="cookies"
              data-component="plate"
            >
              <img
                className="plate__img"
                src="/noir/painting-cookie.jpg"
                width={1400}
                height={1875}
                alt={t(
                  "One cookie on a folded napkin and a tin of crumbs, painted in black and white.",
                  "עוגיה אחת על מגבת מקופפת, וקופסה של פירורים, בציור שחור־לבן."
                )}
              />{" "}
              <span className="scene__wash" /> <span className="scene__dots" />{" "}
              <span className="scene__blinds" /> <span className="scene__light" />{" "}
              <span className="scene__vignette" /> <span className="scene__grain" />
              <figcaption className="plate__caption">
                {t("Fig. 3: The short list.", "איור 3: הרשימה הקצרה.")}
              </figcaption>
            </figure>
          ) : null}
        </main>
        <footer className="foot" data-component="footer">
          <span>
            {t(
              "OmniAgent. Open source under GPL-3.0. Built by people who read the terms so you don't have to.",
              "OmniAgent. קוד פתוח תחת GPL-3.0. נבנו על ידי אנשים שקראו את התנאים, כדי שלא תצטרכו אתם."
            )}
          </span>{" "}
          <i>
            {t(
              "— Liberty Leary, private eye. For hire. Not for judging.",
              "— ליברטי ליארי, בלש פרטי. להזמנה. לא לשיפוט."
            )}
          </i>
        </footer>
      </div>
      <LegalEffects />
    </>
  );
}
