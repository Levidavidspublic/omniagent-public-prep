# OmniAgent: UI PRD for rebuilding every screen (8 Nov 2026)

**Verdict:** this PRD lists every OmniAgent screen and its states, so any builder (Open Design, a factory ticket, a human) can rebuild the whole product in the "Noir Edition" design. The order is landing → onboarding → app (dashboard) → account → owner. Product facts come from the repo PRD (1 Nov) and APP-FLOW (3 Oct); the look comes from `open-design/omniagent-noir/DESIGN.md` and `RULES.md`.

**Marks:** **MVP** ships to the invited alpha. **Gen 1** is the full first generation. **(EXTRAPOLATED)** = a designer's fill. **UNKNOWN** = undecided.

**Build output:** Open Design builds every screen as plain HTML + CSS + a little vanilla JS. That HTML is the baseline, and it is converted to TypeScript/React afterwards. The structure rules are in OPEN-DESIGN-PROMPT.md, and the polish loop is in VERIFY-POLISH.md.

**Beta and pricing (8 Nov, Amit):**
- Signing up for the beta is free, and Amit approves every seat by hand. The 30 approved testers get the full plan ($200–$500 level) free.
- Anyone who doesn't want to wait pays the $1 trial and gets in straight away: 10 days on the $50 plan.
- Upgrading during the trial gives that plan's full usage at once.
- This supersedes the earlier "3-day trial".

**Not in scope:** backend behaviour, providers, pricing per tier (only what the UI must show). The six repo docs stay the source of truth for product facts, and repo writes go through OpenMausBot.

---

## 0. Shared building blocks

Every screen uses these. The specs are in DESIGN.md §6.

| Block | Where | Notes |
|---|---|---|
| Masthead (public) | S01, S02 | top line, wordmark "Omni*Agent*" + fedora mark, double rule, nav row |
| App shell | S10–S22 | sidebar 230px + thread column (max 720px) + top bar. Phone: sidebar = sheet |
| Section head | all | "No. N · Label" kicker, display title, rule draws in |
| Plate | all | framed painting with "Fig. N" caption, wipe-in reveal, slow zoom |
| Liquid glass card | all | forms, chips, chat window, cards, table, FAQ |
| Buttons | all | ink pill (primary), outline pill (secondary), magnetic + light sweep |
| Toast / alert | all | icon + text, never colour alone |
| Empty / loading / error | all | states in §5 |
| Language switch | all | EN / HE, flips `dir` |

**Paintings:** each screen names a painting. ✅ = already in `assets/`. 🖌 = still to paint in Sogni (Fast network, "Included" only) with the prompt recipe in DESIGN.md §5.

---

## 1. Public site

### S01 · Landing / coming soon · `/` · MVP
- **Purpose:** collect beta sign-ups and make the brand promise land in 5 seconds.
- **Sections (in order), as built in the reference HTML:**
  1. Masthead and nav (Demo, Three answers, Compare, FAQ, "Join the beta").
  2. Hero (2.5D): kicker "Coming soon · Invite-only beta". Headline "The Omni agent that doesn't *ominously* judge you." Lede. Glass sign-up (email + "Get on the list"), small print "Free beta, hand-picked: 30 seats. Grown-ups only (18+)." 3 chips, Leary caption. ✅ detective cut-out + street lamps.
  3. Ticker: No lecture mode · Two modes for every model · GPL-3.0, fork it · Memory with receipts · Crypto now. Cards soon. · One small rulebook.
  4. No. 1 Demo: app-window mock with personas, model picker, Regular / Uncensored toggle, typed chat that re-renders when the toggle flips. ✅ office plate.
  5. No. 2 Three answers: topic filter + answer trio (ChatGPT / stock open model / OmniAgent), 12 pairs, "illustrative" labels, Verify notes. ✅ interrogation plate.
  6. No. 3 Personas: three portrait cards. ✅ researcher, tutor, companion.
  7. Quote band: "A hunch is just a fact that hasn't been introduced yet." Words light up as you scroll. ✅ jazz club.
  8. No. 4 Compare: table vs ChatGPT, Venice, Character.AI, Candy AI. Footnote. ✅ evidence board plate.
  9. No. 5 FAQ: 8 items (catch, jailbroken ChatGPT, two versions, off-limits, training, open source, how to pay, Leary). ✅ skyline plate.
  10. Footer: open source GPL-3.0 line + Leary sign-off.
- **States:**
  - sign-up sent: "You're on the list. We'll email you. That's all we'll do."
  - invalid email: one sentence
  - after sign-up, the email link leads to S05 (waiting for approval, or skip for $1)
- **Acceptance:**
  - [ ] identical to `reference/omniagent-coming-soon-reference-v6.html` (verify-polish.mjs band check passes)
  - [ ] Lighthouse accessibility ≥ 95
  - [ ] reduced motion shows everything
  - [ ] Hebrew mirrors
  - [ ] noindex until Amit says otherwise (PRD: unadvertised alpha)

### S02 · Legal pages · `/terms`, `/privacy`, `/cookies` · MVP
- One readable column (max 72 characters), EN / HE switch, a "Draft for a lawyer" banner at the top, readable while signed out.
- 🖌 painting: "a vintage typewriter with a blank sheet, a fountain pen and a stamp on a desk".
- States: language switch keeps your scroll position (EXTRAPOLATED).

---

## 2. Onboarding

### S03 · Sign up / sign in · `/sign-in`, `/sign-up` · MVP
- One email form for both. Checkbox: "I'm 18 or older and accept the Terms and Privacy policy" (links). Primary: "Send my link". No password, no code, no OAuth.
- Layout: centred glass card on warm paper, with a plate to its side on desktop (stacked on phone).
- 🖌 painting: "the detective holding an envelope at an office door with frosted glass, light from the hall".
- **States:**
  - empty
  - "Sending link…"
  - bad email: one sentence
  - box not ticked: inline note, form doesn't submit
  - signed in but not approved → S05
- Copy note: "No passwords. We just send you a link."

### S04 · Check your email · MVP
- "We sent a link to <email>." Resend link (after 30s, EXTRAPOLATED). "Wrong address? Change it."
- 🖌 painting: "a telegram boy handing over an envelope on a rainy street" (adult courier, EXTRAPOLATED).
- Error: link expired → "That link's gone cold. Send a new one."

### S05 · Waiting for approval / skip the line · `/waiting` · MVP
- Shown after sign-in to anyone not yet approved and without a paid trial.
- **Waiting variant:** "You're in the queue. We hand-pick every beta seat, so give us a minute." Optional field: "Tell us your use case" (EXTRAPOLATED).
- **Seats-full variant:** "All 30 free seats are taken. You're on the waitlist."
- Both variants show a skip card: "Can't wait? $1 gets you in today: ten days on the $50 plan." The primary button is "Skip the line for $1" (goes to S20 crypto checkout). The secondary is "I'll wait".
- States: waiting, seats-full, approved (redirect to S06 with the toast "You're in. Beta seat, full plan, on us."), paid trial (redirect to S06), payment pending.
- 🖌 painting: "a jazz club door with a small 'Full house' card on it, warm light leaking from under the door" (the only text allowed is that tiny card, or no text at all).

### S06 · Welcome / first run · MVP (EXTRAPOLATED)
- Three steps, one screen each, skippable:
  1. "Pick your partner": Researcher / Tutor / Companion (Companion is greyed out until S07).
  2. "Pick a model": GLM 5.3 Flash default, others listed. Regular or Uncensored, with one line each.
  3. "House rules": the four hard lines in plain words ("No minors. No sex about real people. No self-harm methods. Nothing illegal.") and "We never train on your chats."
- Progress dots. The final button, "Open the case", goes to the chat.
- Painting per step: ✅ portraits on step 1. 🖌 "a row of vintage radio dials" on step 2. 🖌 "a rule book on a desk under a lamp" on step 3.

### S07 · Age verification · Verified tier · MVP for any adult content
- Explains why ("Adult content needs a quick age check"), hands off to the age-check vendor (Didit proposed, Amit's final yes **UNKNOWN**), then shows the result.
- States: pending, verified (unlocks the Companion's adult option), failed (one sentence + retry), vendor down.
- 🖌 painting: "a ticket booth window at a 1920s theatre, the clerk's hand stamping a ticket".

### S08 · Uncensored-lane gate · Gen 1 (abliterated models)
- From Amit's 26 Sep decision: a risk video, then a 5-question comprehension quiz (≥ 90% of watchers should pass), then an explicit acceptance ("We can't see what you do, and you're responsible for your use").
- Layout: stepper inside a glass card. The video placeholder is a plate.
- 🖌 painting: "a heavy vault door slightly open, light inside".

---

## 3. The app (dashboard)

### S10 · App shell · MVP
- **Sidebar (start side):** wordmark, "New case" (primary), history grouped by day, Personas, Research library, Memory, Settings. Footer: plan pill ("Trial · $1") and turns used / cap (cap value **UNKNOWN**).
- **Top bar:** current persona, model picker (with "Open weights" tag), Regular / Uncensored toggle, language switch.
- **Background:** warm paper. The faded painting of the current persona sits at 5% behind the thread (EXTRAPOLATED).
- Phone: the sidebar is a sheet from the start side, and the top bar compresses to persona + mode.

### S11 · Chat thread · `/chat`, `/chat/[id]` · MVP
- Streaming replies in `aria-live`, saved history that survives a reload, the composer locks while streaming.
- Bubbles as DESIGN.md §6. Uncensored replies get the rose border.
- **Citations:** source cards under the answer, with the quoted line.
- **Images in chat (Runware):** inline plate-style frames, with the safety check on every request.
- **Empty state:** Leary line "Every case starts with a question." + 3 suggested first messages.
- **States:**
  - streaming
  - blocked: coarse code + one sentence; self-harm → help line, no lecture
  - provider down: "That model's not answering. Try again." The message stays in the box
  - offline banner
  - turn cap reached, with the reset time
- 🖌 painting: none in the thread (focus). The empty state uses ✅ office.

### S12 · Classic Deep Research · MVP
- Composer option "Deep Research". A step timeline (plan → search → read → write), a saved report with citations, and a library list.
- 🖌 painting: "endless library stacks with a rolling ladder and one lamp".
- States: running (step N of M), stopped, done, failed step (retry).

### S13 · Council · MVP stretch
- 2–3 model cards answer side by side, rank each other, then the "chair" merges. The merged answer lands last with the ink-offset card style.
- 🖌 painting: "three chairs around a round table under one hanging lamp, papers spread".

### S14 · Persona Discover · `/discover` · MVP (Verified users for adult personas)
- Search, category pills, a grid of portrait cards (4 across on desktop, 2 on phone). Adult personas are hidden until S07.
- ✅ portraits. 🖌 more original adult portraits as personas are added (same recipe).

### S15 · Persona detail and SOUL.md · MVP
- Portrait, name, one-liner, modes (companion/tutor vs adult option), memory toggle, an editable SOUL.md (monospace editor in a glass card), "Start a case".
- States: saving, saved, validation (SOUL.md too long, **UNKNOWN** limit).

### S16 · Memory panel · MVP
- A sheet from the end side: what this persona remembers, as cards. Each has "Forget". Plus "Forget all" (confirm in words) and "Export (.md)".
- 🖌 painting: "a library card catalogue with one drawer pulled open".
- States: empty ("Nothing on file yet."), forgetting, exported.

### S17 · Voice mode (English) · MVP
- Full-screen dark "night edition" overlay: a vintage microphone plate, live waveform as an ink line, "End call". Voice shares the thread and memory.
- 🖌 painting: "a 1920s radio studio microphone under a spotlight".
- States: connecting, listening, speaking, mic blocked, network drop.

---

## 4. Account and money

### S19 · Settings · `/settings` · MVP
- Account (email), language EN / HE, theme (paper / night edition, EXTRAPOLATED), access level (Standard / Verified / Uncensored plan), sign out, delete account (asks once, in words).
- 🖌 painting: "a wooden filing cabinet with brass label holders".

### S20 · Plans and billing · MVP UI (live charges **OPEN**)
- Plan cards: $20, $50, $100, $150, $200, $500 a month. What $100–$200 add is **OPEN**, so show placeholders.
- Trial card: "$1 for 10 days, with the $50 plan's usage. In straight away, no waiting."
- Upgrade rule (shown on every plan card during a trial): "Upgrade now and you get the full plan straight away." What happens to the unused trial days is **UNKNOWN**.
- Beta testers see "Beta seat · full plan · free" instead of a price, with which plan they were granted ($200 or $500).
- Payment line: "Crypto now. Cards soon." Crypto checkout via the processor (NOWPayments, final choice **OPEN**). Card button disabled, with "Coming soon".
- Manual grants show as "Granted by OmniAgent".
- 🖌 painting: "a brass cash register and a ledger on a shop counter".
- States: beta seat (free, full plan), trial active (days left, usage left of $50), trial ending, upgraded mid-trial, paid, payment pending (crypto confirmations), failed.

### S21 · API keys and CLI · Gen 1 (from the $50 plan)
- Key list (masked, never revealed after creation), create key (shown once with Copy), revoke (confirm), usage this month. A snippet tab for the CLI.
- 🖌 painting: "a key ring with old brass keys on a desk blotter".
- Rule: keys never show again after the creation dialog closes.

---

## 5. Owner

### S22 · Owner console · `/admin` · MVP
- Approval queue: approve (gives a free beta seat and the plan level, $200 or $500) or deny. Seat counter (n / 30 free seats); approving is disabled at 30/30.
- Trial users list (paid $1, no approval needed), manual plan grants, and block events (code, time and user only, never the matched text).
- Dense table style: hairline rows, display-serif headers, glass filters.
- 🖌 painting: "a 1920s telephone switchboard with patch cables".

---

## 6. State library (all screens)

| State | Pattern |
|---|---|
| Empty | Leary one-liner + one clear action |
| Loading | skeleton lines in `--border-soft`. Chats type. Long jobs show "step N of M" |
| Error | what happened + what to do, one sentence each. Never "Error:" |
| Blocked | coarse code + plain sentence. Self-harm → help line |
| Offline | top banner, composer disabled, history readable |
| Confirm (destructive) | glass dialog, asks once in words, primary is outline-danger |
| Success | quiet toast, no exclamation marks |

---

## 7. Gen 1 screens (design later, same system)
- Persona Studio (create an original adult persona)
- group persona chat
- photo collection (opt-in)
- short character clips
- voice with talking avatar
- mini/long dramas
- visual novels
- choose-your-own-adventure
- AI-DM campaigns
- notebooks over your files
- mixture of models
- "Bring your own provider account" sign-in (first provider **UNKNOWN**)
- creator programme page

Each gets one 🖌 painting and reuses §0.

---

## 8. Open questions (Amit)
1. One app with a mode switch, or separate surfaces? (repo docs: **UNKNOWN**)
2. Turn cap value per plan.
3. Age-check vendor final yes (Didit?).
4. Crypto processor final pick (NOWPayments or CoinGate).
5. What the $100 / $150 / $200 plans add.
6. Night edition: in-app only, or a toggle on the public site too?
7. Hebrew: the reference's Hebrew view still has about 55 English strings (chips, ticker, demo, FAQ answers). They need a translation pass, then a native-speaker check.
8. Upgrading mid-trial: are the unused trial days or the $1 credited?
9. Which beta testers get the $200 level and which get $500?
