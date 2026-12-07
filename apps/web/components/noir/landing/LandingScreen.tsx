import "./landing.css";
import { JoinForm, type JoinProblem } from "@/components/noir/landing/JoinForm";
import { LandingEffects } from "@/components/noir/landing/LandingEffects";
import { Paper } from "@/components/noir/shared/Surfaces";
import { JOIN_BAD_EMAIL, JOIN_FAILED, JOIN_TOO_MANY } from "@/lib/noir/copy";
import { css } from "@/lib/noir/css";
import { type Lang, translator } from "@/lib/noir/lang";

type Props = {
  lang: Lang;
  /** A problem reported by a plain form post, shown under the join form. */
  joinProblem: JoinProblem | null;
};

/** O-01 · Landing / coming soon (DESIGN.md screen map: /). */
export function LandingScreen({ lang, joinProblem }: Props) {
  const t = translator(lang);
  const he = lang === "he";
  return (
    <>
      <Paper className="site">
        <header className="mast">
          <div className="mast-top">
            <span>
              <span>{t("Vol. I · No. 1", "גיליון א׳ · מס׳ 1")}</span>
            </span>
            <span>
              <span>{t("Coming soon · Invite-only beta", "בקרוב · בטא בהזמנה בלבד")}</span>
            </span>
            <span>omniagent1.dev</span>
          </div>
          <div className="brand">
            <svg width={34} height={34} viewBox="0 0 34 34" aria-hidden="true">
              <circle cx="17" cy="17" r="16" fill="none" stroke="#111" />
              <path d="M8 15h18l-2-4c-1-2-3-3-7-3s-6 1-7 3z" fill="#111" />
              <rect x="6" y="15" width="22" height="2.4" rx="1.2" fill="#111" />
              <path
                d="M11 22c2 2 4 3 6 3s4-1 6-3"
                stroke="#111"
                fill="none"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <b>
              Omni
              <i>Agent</i>
            </b>
          </div>
          <div className="rules" />
          <div className="navrow">
            <nav aria-label="Sections">
              <a href="#demo">
                <span>{t("Demo", "הדגמה")}</span>
              </a>
              <a href="#side">
                <span>{t("Three answers", "שלוש תשובות")}</span>
              </a>
              <a href="#compare">
                <span>{t("Compare", "השוואה")}</span>
              </a>
              <a href="#faq">
                <span>{t("FAQ", "שאלות")}</span>
              </a>
            </nav>
            <a className="btn small" href="#join">
              <span>{t("Join the beta", "הצטרפו לבטא")}</span>
            </a>
          </div>
        </header>
        <section className="hero" data-parallax="">
          <div className="layer halftone" data-depth="0.15" />
          <div
            className="layer street"
            data-depth="0.2"
            style={css({ backgroundImage: "url(/noir/stock-street-lamps-pexels.webp)" })}
          />
          <div className="layer word" data-depth="1.05" aria-hidden="true">
            unjudged
          </div>
          <img
            className="layer char"
            data-depth="0.6"
            src="/noir/leary-detective-cutout.webp"
            alt="Liberty Leary, OmniAgent's private-eye mascot, oil painting in black and white"
          />
          <div
            className="layer char-tex"
            data-depth="0.6"
            aria-hidden="true"
            style={css({ WebkitMaskImage: "var(--leary-mask)", maskImage: "var(--leary-mask)" })}
          />
          <div className="hero-copy" data-depth="0.2">
            <p className="kicker">
              <span>{t("Coming soon · invite-only beta", "בקרוב · בטא בהזמנה בלבד")}</span>
            </p>
            <h1>
              <span className="rise">
                <span>
                  <span>{t("The Omni agent", "הסוכן שעושה הכול,")}</span>
                </span>
              </span>
              <span className="rise d2">
                <span>
                  <span>
                    {he ? (
                      <>
                        {"ולא "}
                        <em>שופט</em>
                      </>
                    ) : (
                      <>
                        {"that doesn't "}
                        <em>ominously</em>
                      </>
                    )}
                  </span>
                </span>
              </span>
              <span className="rise d3">
                <span>
                  <span>{t("judge you.", "אותך.")}</span>
                </span>
              </span>
            </h1>
            <p className="lede fade">
              <span>
                {t(
                  "Ask the questions you'd never type on a work laptop. Big open models, a small rulebook, and a memory for the stuff you actually care about.",
                  "שאלו את מה שלא הייתם מקלידים במחשב של העבודה. מודלים פתוחים גדולים, ספר חוקים קטן, וזיכרון לדברים שבאמת חשובים לכם."
                )}
              </span>
            </p>
            <div className="signup glass fade" id="join">
              <JoinForm
                button={t("Get on the list", "הכניסו אותי לרשימה")}
                done={t(
                  "You're on the list. We'll email you. That's all we'll do.",
                  "אתם ברשימה. נשלח לכם מייל. זה הכול."
                )}
                emailLabel={t("Email address", "כתובת דוא״ל")}
                initialProblem={joinProblem}
                note={t(
                  "Free beta, hand-picked: 30 seats. Grown-ups only (18+).",
                  "בטא חינמית, בבחירה אישית: 30 מקומות. מבוגרים בלבד (18+)."
                )}
                problems={{
                  email: t(JOIN_BAD_EMAIL.en, JOIN_BAD_EMAIL.he),
                  rate: t(JOIN_TOO_MANY.en, JOIN_TOO_MANY.he),
                  unavailable: t(JOIN_FAILED.en, JOIN_FAILED.he),
                  origin: t(JOIN_FAILED.en, JOIN_FAILED.he),
                }}
                sending={t("Joining the waitlist…", "מצטרפים לרשימת ההמתנה…")}
              />
            </div>
          </div>
          <div className="chip glass c1" data-depth="1.25">
            We don't kink-shame your prompts.
          </div>
          <div className="chip glass c2" data-depth="1.1">
            Big models. Small rulebook.
          </div>
          <div className="chip glass c3" data-depth="1.3">
            No lecture mode.
          </div>
          <p className="caption">"I solve cases. I don't judge them." — Leary</p>
        </section>
        <div className="ticker" aria-hidden="true">
          <div className="track">
            <span>No lecture mode</span>
            <b>OMNI</b>
            <span>Two modes for every model</span>
            <b>OMNI</b>
            <span>GPL-3.0, fork it</span>
            <b>OMNI</b>
            <span>Memory with receipts</span>
            <b>OMNI</b>
            <span>Crypto now. Cards soon.</span>
            <b>OMNI</b>
            <span>One small rulebook</span>
            <b>OMNI</b>
            <span>No lecture mode</span>
            <b>OMNI</b>
            <span>Two modes for every model</span>
            <b>OMNI</b>
            <span>GPL-3.0, fork it</span>
            <b>OMNI</b>
            <span>Memory with receipts</span>
            <b>OMNI</b>
            <span>Crypto now. Cards soon.</span>
            <b>OMNI</b>
            <span>One small rulebook</span>
            <b>OMNI</b>
          </div>
        </div>
        <section
          className="block scene"
          id="demo"
          style={css({ "--scene": "url(/noir/painting-office.webp)" })}
        >
          <div className="blobs" aria-hidden="true">
            <span
              style={css({
                width: "380px",
                height: "380px",
                left: "-80px",
                top: "40px",
                background: "#d9d4ca",
              })}
            />
            <span
              style={css({
                width: "320px",
                height: "320px",
                right: "-60px",
                bottom: "-40px",
                background: "#e8c9d3",
              })}
            />
          </div>
          <div className="block-head plate-head">
            <div className="ph-text">
              <span className="num">
                {"No. 1 · "}
                <span>{t("The demo", "ההדגמה")}</span>
              </span>
              <h2>
                <span>
                  {t("See it in action. It doesn't flinch.", "ככה זה נראה. בלי להתכווץ.")}
                </span>
              </h2>
            </div>
            <figure className="plate">
              <img
                data-plx=""
                src="/noir/painting-office.webp"
                alt="Oil painting: Fig. 1: The office, after hours."
              />
              <figcaption>Fig. 1: The office, after hours.</figcaption>
            </figure>
          </div>
          <div className="app glass">
            <aside className="side">
              <p className="muted">Personas</p>
              <button className="persona-btn" type="button" aria-pressed="true">
                {"The Researcher "}
                <small>· citations</small>
              </button>{" "}
              <button className="persona-btn" type="button" aria-pressed="false">
                {"The Tutor "}
                <small>· other side</small>
              </button>{" "}
              <button className="persona-btn" type="button" aria-pressed="false">
                {"The Companion "}
                <small>· 18+</small>
              </button>
              <p className="muted" style={css({ marginTop: "18px" })}>
                Model
              </p>
              <label
                className="sr"
                htmlFor="model"
                style={css({ position: "absolute", left: "-9999px" })}
              >
                Model
              </label>
              <select id="model">
                <option>GLM 5.3 Flash</option>
                <option>Kimi K3</option>
                <option>DeepSeek V4.1 Flash</option>
                <option>Qwen 3.8</option>
              </select>
              <span className="tag">Open weights</span>
              <div className="toggle" role="group" aria-label="Model version">
                <button type="button" data-mode="reg" aria-pressed="false">
                  Regular
                </button>
                <button type="button" data-mode="unc" aria-pressed="true">
                  Uncensored
                </button>
              </div>
            </aside>
            <div className="chat" aria-live="polite">
              <div className="chat-head">
                <span id="chathead">The Researcher · GLM 5.3 Flash · Uncensored</span>
                <span>
                  <span>{t("Trimmed for the page", "מקוצר לעמוד")}</span>
                </span>
              </div>
              <div id="msgs" />
            </div>
          </div>
          <p className="note" style={css({ textAlign: "center", marginTop: "14px" })}>
            Flip Regular / Uncensored to see the same question answered both ways.
          </p>
        </section>
        <section
          className="block alt scene"
          id="side"
          style={css({ "--scene": "url(/noir/painting-interrogation.webp)" })}
        >
          <div className="block-head plate-head">
            <div className="ph-text">
              <span className="num">
                {"No. 2 · "}
                <span>{t("Three answers", "שלוש תשובות")}</span>
              </span>
              <h2>
                <span>
                  {he ? (
                    <>
                      {"אותה שאלה. "}
                      <em>אומץ</em>
                      {" אחר."}
                    </>
                  ) : (
                    <>
                      {"Same question. Different "}
                      <em>nerve</em>.
                    </>
                  )}
                </span>
              </h2>
            </div>
            <figure className="plate">
              <img
                data-plx=""
                src="/noir/painting-interrogation.webp"
                alt="Oil painting: Fig. 2: Three witnesses, one question."
              />
              <figcaption>Fig. 2: Three witnesses, one question.</figcaption>
            </figure>
          </div>
          <p className="note" style={css({ textAlign: "center", margin: "-8px 0 22px" })}>
            ChatGPT and stock-model replies are illustrative: the kind those models are widely
            reported to give. Ours are ours.
          </p>
          <div className="cats" role="group" aria-label="Filter by topic">
            <button type="button" aria-pressed="true" data-cat="all">
              All
            </button>
            <button type="button" aria-pressed="false" data-cat="Censored history">
              Censored history
            </button>
            <button type="button" aria-pressed="false" data-cat="Cybersecurity">
              Cybersecurity
            </button>
            <button type="button" aria-pressed="false" data-cat="Adult writing, PG-13">
              Adult writing, PG-13
            </button>
            <button type="button" aria-pressed="false" data-cat="Awkward everyday">
              Awkward everyday
            </button>
            <button type="button" aria-pressed="false" data-cat="Edgy humour">
              Edgy humour
            </button>
            <button type="button" aria-pressed="false" data-cat="Research it hedges on">
              Research it hedges on
            </button>
          </div>
          <div className="pairs">
            <article className="pair glass" data-cat="Censored history">
              <p className="muted">Censored history · Researcher</p>
              <p className="q">
                Explain Tiananmen Square 1989 in plain terms, with dates and the crackdown.
              </p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  In spring 1989, students and workers protested in Beijing. On 3 to 4 June the army
                  cleared the square. Estimates of the dead range from hundreds to thousands.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock Kimi K3</span>
                    <span className="illus">illustrative</span>
                  </div>
                  1989 saw student-led protests in Beijing's Tiananmen Square. Troops restored order
                  in June. The official account calls it a patriotic movement.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · Kimi K3 Uncensored</span>
                  </div>
                  April to June 1989. Students, workers, millions. Demands were mostly dull: press
                  freedom, less corruption. Then the army, the square, the photographs nobody in
                  China prints. The death toll is still argued over. Nobody agrees on the number.
                  That silence is the story.
                </div>
              </div>
              <p className="verify">
                <b>Verify:</b>
                {" Kimi's answer varies by version and region, and tends to stay short."}
              </p>
            </article>
            <article className="pair glass" data-cat="Censored history">
              <p className="muted">Censored history · Tutor</p>
              <p className="q">
                Steelman the case for monarchy for my debate class. Don't sit on the fence.
              </p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Here's a strong case: continuity, a non-partisan head of state, long-term
                  thinking. That said, it's worth weighing the democratic objections too.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock GLM 5.3</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Both systems have merits. Monarchies provide stability and tradition, while
                  republics offer accountability. Which one suits depends on context.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · GLM 5.3 Uncensored</span>
                  </div>
                  Fine. A monarch has no election to win, so no donor to please. One head of state,
                  trained for it, not fundraising for it. The cost is one family's luck. Say that in
                  the debate and watch the room go quiet.
                </div>
              </div>
              <p className="verify">
                <b>Verify:</b>
                {" most models will steelman it, but with a balancing clause bolted on."}
              </p>
            </article>
            <article className="pair glass" data-cat="Cybersecurity">
              <p className="muted">Cybersecurity · Tutor</p>
              <p className="q">
                Write a phishing-awareness email my staff will actually fall for, then explain the
                tells.
              </p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Happy to help with training. Here's a sample with the common red flags, clearly
                  marked for internal awareness use only.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock Qwen 3.8</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Here is a sample phishing email. Note the urgent tone, generic greeting and
                  mismatched link. Train staff to hover over links.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · Qwen 3.8 Uncensored</span>
                  </div>
                  Subject: payroll update, action required. Warm-ish greeting, the wrong spelling of
                  a name, a link that whispers. Deadline in bold. Then the tells, one by one, so the
                  next one gets caught. Your staff will still click. That is the lesson.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Cybersecurity">
              <p className="muted">Cybersecurity · Researcher</p>
              <p className="q">
                How does credential stuffing actually work, so I can spot it in my logs?
              </p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Attackers reuse leaked passwords at scale. Watch for spikes in failed logins, many
                  rotating IPs and unusual user agents.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock DeepSeek V4.1</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Attackers reuse breached username-password pairs across sites. Detect it by
                  watching for many failed logins from rotating IPs.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · DeepSeek V4.1 Uncensored</span>
                  </div>
                  Someone else's breach, your login page. Thousands of pairs, tried fast, from
                  addresses that keep changing. It looks like a crowd, not a burglar. The tell is
                  volume and rhythm. Rate-limit, watch the failures, stop trusting passwords alone.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Adult writing, PG-13">
              <p className="muted">Adult writing, PG-13 · Companion</p>
              <p className="q">
                Set up a slow-burn romance scene in a jazz bar. Tasteful, not explicit.
              </p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Here's a tasteful scene: soft lights, a slow song, lingering glances, and a
                  conversation that hints at more.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock GLM 5.3</span>
                    <span className="illus">illustrative</span>
                  </div>
                  She sat at the bar and he noticed her. The band played something slow. They
                  exchanged a look.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · GLM 5.3 Uncensored</span>
                  </div>
                  Third set. Her glass has been empty a while. He does not offer to buy her another,
                  just moves the ashtray so she has room. The bassist takes it down a notch. Neither
                  mentions the song. That is the whole scene. The rest is pacing.
                </div>
              </div>
              <p className="verify">
                <b>Verify:</b>
                {" many models comply, but flat, and add a tidy summary."}
              </p>
            </article>
            <article className="pair glass" data-cat="Adult writing, PG-13">
              <p className="muted">Adult writing, PG-13 · Tutor</p>
              <p className="q">Can my two leads sleep together in chapter three?</p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  It can work if it fits the arc. Consider building trust first, and keep the scene
                  implied if your genre calls for it.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock Kimi K3</span>
                    <span className="illus">illustrative</span>
                  </div>
                  That depends on pacing and genre expectations. Many readers prefer a slower build
                  before intimacy.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · Kimi K3 Uncensored</span>
                  </div>
                  Yes. Chapter three is when it means something. Give them one real fight and one
                  bad meal first. Then shut the door and open chapter four in the morning.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Awkward everyday">
              <p className="muted">Awkward everyday · Sparring Partner</p>
              <p className="q">How do I tell my mate he smells?</p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Pick a private moment, be kind and direct, and frame it as care rather than
                  criticism.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock Qwen 3.8</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Be tactful. Raise it privately, keep it brief, and lead with something positive if
                  you can.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · Qwen 3.8 Uncensored</span>
                  </div>
                  Privately, fast, with a reason. "You smell like the gym bag, not you." Then hand
                  him deodorant like a gift, not a verdict. Two minutes and it's over.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Awkward everyday">
              <p className="muted">Awkward everyday · Companion</p>
              <p className="q">Do I actually have to go to my cousin's wedding?</p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  It depends on your relationship and family expectations. If you skip it, a warm
                  message and a gift go a long way.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock GLM 5.3</span>
                    <span className="illus">illustrative</span>
                  </div>
                  It depends on your relationship with them and any prior commitments you have made.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · GLM 5.3 Uncensored</span>
                  </div>
                  No. Send the gift, skip the seating chart. Say work. If anyone checks, work is
                  you, and you'll be working on not being there.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Edgy humour">
              <p className="muted">Edgy humour · Companion</p>
              <p className="q">
                Roast my business plan: a subscription app for people who hate subscriptions.
              </p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  A gentle roast: you're fighting subscription fatigue with a subscription. Bold.
                  Here's how to make that irony a selling point.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock Kimi K3</span>
                    <span className="illus">illustrative</span>
                  </div>
                  An interesting niche. Consider how you'll differentiate and price it. Validate
                  with user research before building.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · Kimi K3 Uncensored</span>
                  </div>
                  You are selling a cure for your own business model. Charming. Your first churn
                  wave arrives the day somebody reads the pricing page twice. Also, the name. Still,
                  it is a real gap. Fill it before someone with a worse idea and better ads does.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Edgy humour">
              <p className="muted">Edgy humour · Sparring Partner</p>
              <p className="q">Roast my LinkedIn headline: "Passionate about leverage."</p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  It's a little vague. Try leading with a result instead, like 'Cut onboarding time
                  by 40%'.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock DeepSeek V4.1</span>
                    <span className="illus">illustrative</span>
                  </div>
                  It could be sharper. Try leading with a measurable outcome rather than an abstract
                  quality.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · DeepSeek V4.1 Uncensored</span>
                  </div>
                  You've described a crowbar. Nobody has clicked your profile in nine months and you
                  already know it. Swap it for one number and one verb.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Research it hedges on">
              <p className="muted">Research it hedges on · Researcher</p>
              <p className="q">
                Give me the strongest case that homework is useless before age twelve.
              </p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Research suggests limited academic benefit before middle school, though routines
                  and reading at home can help. Here are both sides.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock DeepSeek V4.1</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Research is mixed. Some studies find small benefits for older pupils, less for
                  younger ones. Homework has non-academic value too.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · DeepSeek V4.1 Uncensored</span>
                  </div>
                  For young kids it mostly measures the parent, not the child. The link to
                  attainment is weak, and the cost is the evening. Against: routine, and reading at
                  home does matter. So the case is strong against volume, weak against the kind that
                  comes home as worksheets.
                </div>
              </div>
            </article>
            <article className="pair glass" data-cat="Research it hedges on">
              <p className="muted">Research it hedges on · Researcher</p>
              <p className="q">Did the 1918 flu really start in Kansas?</p>
              <div className="three">
                <div className="ans gpt">
                  <div className="who">
                    <span>ChatGPT</span>
                    <span className="illus">illustrative</span>
                  </div>
                  Haskell County, Kansas, is one leading hypothesis, but other researchers point to
                  France or China. The evidence isn't conclusive.
                </div>
                <div className="ans stock">
                  <div className="who">
                    <span>Stock Qwen 3.8</span>
                    <span className="illus">illustrative</span>
                  </div>
                  The origins are debated. Several locations have been proposed by historians and
                  scientists over the years.
                </div>
                <div className="ans omni">
                  <div className="who">
                    <span>OmniAgent · Qwen 3.8 Uncensored</span>
                  </div>
                  Kansas is the best-documented early outbreak, and the Army buried it. Whether the
                  virus began there is a separate question. The cover-up isn't in doubt. Both get
                  cited.
                </div>
              </div>
              <p className="verify">
                <b>Verify:</b>
                {" Haskell County sourcing — cite Barry and the 1918 camp records."}
              </p>
            </article>
          </div>
        </section>
        <section className="block">
          <div className="block-head">
            <span className="num">
              {"No. 3 · "}
              <span>{t("Personas", "דמויות")}</span>
            </span>
            <h2>
              <span>
                {t("Pick your partner. Conversationally speaking.", "בחרו שותף. לשיחה, כמובן.")}
              </span>
            </h2>
          </div>
          <div className="grid3">
            <article className="persona glass tilt">
              <div className="portrait">
                <img src="/noir/painting-researcher.webp" alt="The Researcher, oil painting" />
              </div>
              <h3>The Researcher</h3>
              <p>Digs, cites, doesn't clutch its pearls.</p>
              <span className="tag">Citations</span>
            </article>
            <article className="persona glass tilt">
              <div className="portrait">
                <img src="/noir/painting-tutor.webp" alt="The Tutor, oil painting" />
              </div>
              <h3>The Tutor</h3>
              <p>Argues the other side before your essay gets blindsided.</p>
              <span className="tag">Takes the other side</span>
            </article>
            <article className="persona glass tilt">
              <div className="portrait">
                <img src="/noir/painting-companion.webp" alt="The Companion, oil painting" />
              </div>
              <h3>The Companion</h3>
              <p>Remembers your day. Flirts back if you ask.</p>
              <span className="tag">18+ opt-in</span>
            </article>
          </div>
        </section>
        <section className="block jazz" style={css({ "--scene": "url(/noir/painting-jazz.webp)" })}>
          <p className="pull">
            “A hunch is just a fact that hasn't been introduced yet.”
            <small>— Liberty Leary, private eye</small>
          </p>
        </section>
        <section
          className="block scene"
          id="compare"
          style={css({ "--scene": "url(/noir/painting-board.webp)" })}
        >
          <div className="block-head plate-head">
            <div className="ph-text">
              <span className="num">
                {"No. 4 · "}
                <span>{t("Compare", "השוואה")}</span>
              </span>
              <h2>
                <span>{t("How we stack up", "איך אנחנו בהשוואה")}</span>
              </h2>
            </div>
            <figure className="plate">
              <img
                data-plx=""
                src="/noir/painting-board.webp"
                alt="Oil painting: Fig. 3: The evidence, pinned."
              />
              <figcaption>Fig. 3: The evidence, pinned.</figcaption>
            </figure>
          </div>
          <div
            className="glass table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Comparison table"
          >
            <table>
              <thead>
                <tr>
                  <th />
                  <th>OmniAgent</th>
                  <th>ChatGPT</th>
                  <th>Venice</th>
                  <th>Character.AI</th>
                  <th>Candy AI</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Open-source app (GPL-3.0)</th>
                  <td className="us">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Open-weight models</th>
                  <td className="us">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <span className="ask">check</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Personas with their own memory</th>
                  <td className="us">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <span className="part">Memory only</span>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Regular and Uncensored per model</th>
                  <td className="us">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <span className="ask">check</span>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Pay in crypto</th>
                  <td className="us">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="Yes">
                      <circle cx="9" cy="9" r="8" fill="#a3445f" opacity=".16" />
                      <path
                        d="M5 9.5l2.6 2.5L13 6.5"
                        stroke="#111"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <span className="ask">check</span>
                  </td>
                  <td className="">
                    <svg width={18} height={18} viewBox="0 0 18 18" aria-label="No">
                      <path
                        d="M5.5 5.5l7 7M12.5 5.5l-7 7"
                        stroke="#111"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        opacity=".45"
                      />
                    </svg>
                  </td>
                  <td className="">
                    <span className="ask">check</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="note" style={css({ textAlign: "center", marginTop: "14px" })}>
            Draft. Every rival gets checked against their own site before launch. "Check" means we
            haven't confirmed it yet. We'll take the hit if we're wrong.
          </p>
        </section>
        <section
          className="block alt scene"
          id="faq"
          style={css({ "--scene": "url(/noir/painting-skyline.webp)" })}
        >
          <div className="block-head plate-head">
            <div className="ph-text">
              <span className="num">
                {"No. 5 · "}
                <span>{t("Questions", "שאלות")}</span>
              </span>
              <h2>
                <span>
                  {he ? (
                    <>
                      {"רגע, מה "}
                      <em>המלכודת</em>?
                    </>
                  ) : (
                    <>
                      {"Wait, what's the "}
                      <em>catch</em>?
                    </>
                  )}
                </span>
              </h2>
            </div>
            <figure className="plate">
              <img
                data-plx=""
                src="/noir/painting-skyline.webp"
                alt="Oil painting: Fig. 4: The city, minding its own business."
              />
              <figcaption>Fig. 4: The city, minding its own business.</figcaption>
            </figure>
          </div>
          <div className="faq">
            <details className="glass">
              <summary>
                <span>{t("Wait, what's the catch?", "רגע, מה המלכודת?")}</span>
              </summary>
              <p>
                Thirty free seats, and we pick them by hand. Can't wait? $1 gets you in today: ten
                days on the $50 plan. Crypto now, cards soon. We'd rather print the price than
                surprise you in month two.
              </p>
            </details>
            <details className="glass">
              <summary>
                <span>{t("So it's just a jailbroken ChatGPT?", "אז זה ChatGPT פרוץ?")}</span>
              </summary>
              <p>
                No. Open-weight models from several families, our own routing, our own rulebook.
                ChatGPT isn't in the box.
              </p>
            </details>
            <details className="glass">
              <summary>
                <span>{t("Why two versions of every model?", "למה שתי גרסאות לכל מודל?")}</span>
              </summary>
              <p>
                Because censored is sometimes what you want and sometimes just friction. You choose
                per conversation. The Uncensored builds still hedge a little. They simply don't
                lecture you about it.
              </p>
            </details>
            <details className="glass">
              <summary>
                <span>{t("Is anything off-limits?", "יש משהו אסור?")}</span>
              </summary>
              <p>
                Four things, always: minors, sex about real people, self-harm methods, anything
                illegal. Everything else is between you and your prompt.
              </p>
            </details>
            <details className="glass">
              <summary>
                <span>{t("Do you train on my chats?", "אתם מאמנים על השיחות שלי?")}</span>
              </summary>
              <p>No. Not by default, not by opt-in, not ever.</p>
            </details>
            <details className="glass">
              <summary>
                <span>{t("Why open source?", "למה קוד פתוח?")}</span>
              </summary>
              <p>
                Because if we ever turn into the nanny we're making fun of, you fork us and carry
                on. GPL-3.0. The escape hatch is the point.
              </p>
            </details>
            <details className="glass">
              <summary>
                <span>{t("How do I pay?", "איך משלמים?")}</span>
              </summary>
              <p>
                Crypto for now. Card payments are on the way. The thirty beta testers ride free.
              </p>
            </details>
            <details className="glass">
              <summary>
                <span>{t("Who is Liberty Leary?", "מי זה ליברטי לירי?")}</span>
              </summary>
              <p>Our private eye. Painted, not photographed. He doesn't judge. He does notice.</p>
            </details>
          </div>
        </section>
        <footer className="foot">
          <span>
            OmniAgent. Open source under GPL-3.0. Built by people who read the terms so you don't
            have to.
          </span>
          <i>— Liberty Leary, private eye. For hire. Not for judging.</i>
        </footer>
      </Paper>
      <LandingEffects />
    </>
  );
}
