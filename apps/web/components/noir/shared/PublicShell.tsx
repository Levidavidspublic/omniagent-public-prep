import type { ReactNode } from "react";
import { ToastHost } from "@/components/noir/shared/ToastHost";
import { type Lang, translator } from "@/lib/noir/lang";

type Props = {
  lang: Lang;
  title: string;
  skip: { href: string; label: string };
  /** Query values the language button must keep (for example the chosen plan). */
  keep?: Record<string, string>;
  children: ReactNode;
};

/**
 * The app shell as the public sees it. The design's sidebar (new case, history,
 * agents, model picker) and the top-bar model and mode controls belong to the
 * signed-in app, which the coming-soon surface does not have, so they are not
 * rendered here; the brand moves into the top bar.
 */
export function PublicShell({ lang, title, skip, keep, children }: Props) {
  const t = translator(lang);
  const he = lang === "he";
  return (
    <>
      <a className="skip-link" href={skip.href}>
        {skip.label}
      </a>
      <div className="site app-site">
        <div className="shell shell--public">
          <div>
            <header className="topbar" data-component="topbar">
              <div className="topbar__left">
                <a
                  aria-label={t("OmniAgent home", "OmniAgent, דף הבית")}
                  className="topbar__brand"
                  href="/"
                  lang="en"
                >
                  <svg aria-hidden="true" viewBox="0 0 34 34">
                    <circle cx="17" cy="17" fill="none" r="16" stroke="currentColor" />
                    <path d="M8 15h18l-2-4c-1-2-3-3-7-3s-6 1-7 3z" fill="currentColor" />
                    <rect fill="currentColor" height="2.4" rx="1.2" width="22" x="6" y="15" />
                    <path
                      d="M11 22c2 2 4 3 6 3s4-1 6-3"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="1.6"
                    />
                  </svg>
                  <span className="sidebar__word">
                    Omni<i>Agent</i>
                  </span>
                </a>
                <span aria-hidden="true" className="topbar__sep" />
                <span className="topbar__title">{title}</span>
              </div>
              <div className="topbar__right">
                <form className="lang-form" method="get">
                  {Object.entries(keep ?? {}).map(([name, value]) => (
                    <input key={name} name={name} type="hidden" value={value} />
                  ))}
                  <button
                    className="lang-toggle"
                    lang={he ? "en" : "he"}
                    name="lang"
                    type="submit"
                    value={he ? "en" : "he"}
                  >
                    {he ? "English" : "עברית"}
                  </button>
                </form>
              </div>
            </header>
            {children}
          </div>
        </div>
      </div>
      <ToastHost />
    </>
  );
}
