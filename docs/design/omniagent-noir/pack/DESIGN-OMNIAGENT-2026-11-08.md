# OmniAgent design: Noir Edition (8 Nov 2026, updated 15:30)

## 1. Verdict
OmniAgent's new look is a white-paper 1920s newspaper: ink, smoky rose, serif italics, and black-and-white oil paintings with canvas texture, plus jazzy fade-in / fade-out motion.
Open Design builds every screen as plain HTML, the baseline you convert to TypeScript/React. The landing page must be identical to the reference, and a polish loop (script + eye check, 3 rounds at most) has to pass before each batch counts as done.
Everything is in this folder. The part you upload to Open Design is `open-design-upload\`. Start with `00-READ-ME-FIRST.md`.

## 2. DESIGN.md (Open Design format)
The real file is `DESIGN-OMNIAGENT-2026-11-08/open-design/omniagent-noir/DESIGN.md`. Its tokens are in `tokens.css` (all 56 required tokens, checked against Open Design's schema). A copy is below so this page stands alone.

## Design — OmniAgent "Noir Edition"

The locked design system for OmniAgent. Every screen reads this file first. `tokens.css` holds the values; this file explains intent. If they disagree, fix them together. Visual ground truth: `reference/omniagent-coming-soon-reference-v6.html` (the approved mockup, 8 Nov 2026; S01 must match it).

Marks: **(EXTRAPOLATED)** = a designer's fill, not an owner decision. **UNKNOWN** = not decided.

### 1. Visual theme and atmosphere

- **One line:** a white-paper 1920s New York newspaper, read in a jazz club, by a private eye who doesn't judge you.
- **Genre:** editorial. Masthead, thin double rules, numbered sections ("No. 1 · The demo"), figure captions ("Fig. 1: The office, after hours").
- **Paper and ink:** warm off-white paper, near-black ink, one smoky-rose accent used sparingly.
- **Imagery:** black-and-white oil paintings with heavy, visible brushstrokes and canvas texture, in a painted comic-cover realism style. Every screen gets one painting.
- **Mascot:** Liberty Leary, an original 1920s New York private eye (trench coat, fedora, dry sideways look). He appears cut out and layered in the hero, never as a cartoon.
- **Depth:** layered 2.5D. The stack is paper, halftone dots, faded painting, giant outline word, cut-out character, frosted "liquid glass" cards, then floating chips.
- **Feel:** jazzy, sly, premium, clean. The vibe of a 1960s caper-film theme, with no characters, music or artwork from any film.
- **Not this:** dark neon "AI" sites, gradient blobs as the main look, purple-blue tech palettes, cartoon mascots, stock photos of people.

### 2. Colour roles and contrast

| Role | Token | Value | Use |
|---|---|---|---|
| Paper (page) | `--bg` | `#fbfaf7` | page canvas |
| Card | `--surface` | `#ffffff` | answer cards, inputs, chat bubbles (bot) |
| Warm paper | `--surface-warm` | `#f2efe8` | alternate sections ("alt" bands) |
| Ink | `--fg` | `#111111` | text, rules, primary buttons, user chat bubbles |
| Ink 2 | `--fg-2` | `#2b2b2b` | lede and long body text |
| Muted | `--muted` | `#4a4a4a` | captions, kickers, labels |
| Meta | `--meta` | `#6b6b6b` | tiny metadata only (≥ 13px) |
| Hairline | `--border` | `rgba(17,17,17,0.14)` | card edges, table rows |
| Smoky rose | `--accent` | `#a3445f` | one italic word per headline, quote marks, active underline, OmniAgent column. **Max 2 uses per screen.** |

- Contrast checked on paper and warm paper: ink 18:1 / 16:1, muted 8.5:1 / 7.7:1, meta 5.1:1 / 4.6:1, rose 5.7:1 / 5.2:1, white on rose 5.9:1. All pass WCAG 2.2 AA for normal text.
- The approved mockup used `#b8506f`. That fails AA on warm paper (4.1:1), so the system uses `#a3445f`.
- Never signal by colour alone: blocked or error states carry an icon and a text label.
- **Night edition (EXTRAPOLATED, for in-app dark mode):** bg `#0f0f10`, surface `#17171a`, fg `#f4f1ea`, muted `#b9b4aa`, border `rgba(244,241,234,0.16)`, accent `#d9849e`. Same rules. The marketing site stays white.

### 3. Typography

| Role | English | Hebrew | Notes |
|---|---|---|---|
| Display (headlines, masthead, section titles, quotes, FAQ questions) | Instrument Serif 400, roman and italic | Frank Ruhl Libre 400–700 | italics carry the jazz; one italic accent word per headline |
| Body (UI, paragraphs, buttons) | IBM Plex Sans Hebrew 400/500/600 | same family | one family covers both scripts |
| Mono (model names, code, keys) | IBM Plex Mono | — | — |

Scale (tokens `--text-*`): 12 · 14 · 17 (body) · 20 · 26 · 44 · 64 · 92 px. Headlines use `clamp()`: hero `clamp(48px,6.4vw,92px)`, section `clamp(34px,4.4vw,58px)`.

- Line height: body 1.6, display 0.95. Display tracking −0.015em. Kicker labels: 11–12px, uppercase, +0.14em tracking, `--muted`.
- The lede is set in the display serif at 24px, line height 1.35.
- Body never goes below 15px in the app or 13px for metadata. No justified text, and lines stay ≤ 72 characters (dyslexia-friendly).

### 4. Spacing, layout and composition

- 4-pt spacing (`--space-1` … `--space-12`). Section padding: 72 / 56 / 48px (desktop / tablet / phone). Container max 1240px, gutters 40 / 24 / 20px.
- **Masthead:** a top line (issue, status, domain), a centred wordmark "Omni*Agent*" with a fedora mark, a double rule (1px + 3px double), and a nav row.
- **Section head pattern:** "No. N · Label" kicker on the left, display title, and a 1px ink rule that draws in. When a section has a painting, the head becomes two columns: text left, painting plate right.
- **Plate:** the framed painting. 16:9, 1px ink border, 4px radius, 8px solid ink offset shadow, tilted 0.6°, italic "Fig. N" caption on a dark fade.
- **Hero (2.5D):** copy column left (max 600px), cut-out character right (96% of hero height), halftone dots and a faded street painting behind him, a giant italic outline word ("unjudged") behind everything, and 3 floating glass chips.
- **App layout:** sidebar 230px (personas, history, model, mode) and a thread column max 720px with the composer pinned to the bottom. On phone, the sidebar becomes a sheet.
- **RTL:** every layout uses logical properties (`inset-inline-start`, `margin-inline`), so Hebrew mirrors without separate CSS. Colour washes and gradients flip under `[dir=rtl]`.

### 5. Imagery: oil paintings and texture

- **Source:** generated in Sogni (Fast network, "Included" on Amit's plan, no credits). Original subjects only: no real people, no known characters, no logos, no readable text.
- **Prompt recipe (append to every image prompt):** "Oil painting with thick visible impasto brushstrokes and canvas texture, painted comic-cover realism, black-and-white film noir palette, warm paper tone, dramatic chiaroscuro lighting, empty negative space on the left. No text, no logos, family friendly."
- **Post-processing:** greyscale, autocontrast, then tint black `#121110` to white `#faf7f0`. Export WebP: 1400px for scenes, 760px for portraits, cut-outs with alpha.
- **Cut-outs:** generate on "a plain flat light grey background", then remove the background (rembg isnet-general-use). Use them only in the hero.
- **Texture layers (always on, on every painting and character):**
  - *Canvas:* an SVG turbulence brush texture (`baseFrequency .55 .07`), `mix-blend-mode: soft-light`. On the hero cut-out it is masked by the cut-out's own alpha, so the texture sits only on the character.
  - *Grain:* fine noise over the whole page at 9%, animated in 6 steps every 1.2s like film flicker.
  - *Halftone:* 9px dot grid behind the hero character, radial-masked.
- **Approved set (8 Nov):** detective cut-out (hero), office after hours (demo / chat), interrogation room (comparison), evidence board (comparison table / research), jazz club (quote band), skyline from a fire escape (FAQ / footer), and portraits of the Researcher, the Tutor and the Companion. Files are in `assets/`.

### 6. Components and interaction states

- **Primary button:** ink fill, paper text, pill radius, 13×22px padding, IBM Plex 500. Hover: lift 3px, −1° tilt, light sweep, magnetic pull toward the cursor (max ~6px). Focus: `--focus-ring`.
- **Secondary button:** transparent with a 1px ink ring and the same shape.
- **Liquid glass card:** `rgba(255,255,255,.55)`, `backdrop-filter: blur(16px) saturate(160%)`, 1px white border, inner top highlight, soft shadow (`--elev-raised`), a diagonal sheen, and 6% grain. Radius `--radius-lg`. Used for sign-up, chips, chat window, answer pairs, persona cards, table, FAQ items.
- **Chip:** glass pill, display italic 18px. Floats with a 7s bob.
- **Plate:** see §4. Reveals with a left-to-right wipe, then a slow Ken Burns zoom and scroll drift.
- **Persona card:** glass card with a 4:5 portrait on top (canvas texture), display-serif name, one line, a tag pill. 3D tilt on hover (max 9°).
- **Chat bubbles:** user = ink fill, paper text, bottom-end corner 6px. Bot = white with a hairline. Bot in Uncensored mode = smoky-rose border. Text types out when the chat first appears.
- **Mode toggle:** pill with 2 segments, Regular / Uncensored. The active segment is ink. It re-renders the conversation in that mode.
- **Model picker:** native select styled to a 10px radius, with an "Open weights" tag beneath.
- **Answer trio (comparison):** three columns: ChatGPT (dashed hairline, grey text, "illustrative"), Stock open model (light grey fill, "illustrative"), OmniAgent (white, 1px ink border, 4px solid ink offset shadow, rose label). The OmniAgent column always lands last.
- **Topic filter:** ink-outline pills. The active one is ink-filled.
- **Comparison table:** display-serif row labels, hand-drawn check and cross marks, the OmniAgent column tinted rose at 7%. Unconfirmed cells say "check" in a dashed pill.
- **FAQ item:** glass `details`. The display-serif question has a rose "+" that rotates 45° when open.
- **Ticker:** an italic serif line between 1px rules, scrolling over 46s, with "OMNI" separators in rose caps.
- **Form field:** pill input, 1px ink border, white fill, a real-example placeholder ("you@email.com").
- **Alerts and states:** icon + text label. Blocked replies show a coarse code and one plain sentence, never the matched text.

### 7. Motion and interaction

- **One easing for everything that reveals:** `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-standard`), 1000ms, following Prestige UI. "Slink" overshoot `cubic-bezier(.34,1.56,.64,1)` only for small playful moves (button hover, headline rise, chat bubbles).
- **Scroll reveal, in and out:** blocks fade in, rise 28px and unblur from 6px. They fade back out when they leave the viewport, and re-enter on scroll. Groups stagger by 70–120ms (pairs, cards, rows, FAQ). Threshold 12%, bottom margin −6%.
- **Hero load:**
  - the masthead rules draw from the centre (1.4s)
  - headline lines rise out of a mask, staggered 0.12s
  - the lede slinks in from the start side
  - chips float
  - the outline word drifts slowly (26s)
  - mouse parallax by layer depth (0.15 to 1.3)
- **Signature moves (from the AIMRAN reference):** magnetic buttons, a light-sweep shimmer on buttons and the rose italic word, and a Keynote-style quote where words light up with scroll progress.
- **Paintings:** wipe-in reveal (1.3s), Ken Burns zoom 1 → 1.08 over 18s, scroll drift.
- **Section rules** draw from the start side when the head reveals.
- **Reduced motion:** every animation, parallax, typing, grain and reveal is off. All content is visible immediately and chats render fully. This is mandatory, not optional.
- **Never:** bounce loops, autoplaying sound, scroll-jacking, motion that hides content you need to act on.

### 8. Accessibility

- WCAG 2.2 AA minimum (see §2). Visible focus on every control. Touch targets ≥ 44px. Full keyboard path through sign-up, chat, toggle, picker, filters and FAQ.
- Streaming replies sit in `aria-live="polite"`. Decorative layers are `aria-hidden`. Every painting has alt text that describes it as an oil painting.
- Dyslexia and ADHD-friendly: short lines, one idea per line, no walls of text, no justified text, generous spacing, motion that can be switched off.
- Hebrew pages set `dir="rtl"` and `lang="he"`. Mixed-direction strings use `dir="auto"`.

### 9. Voice and copy

- Cheeky, dry, confident, jazzy, a little noir. Double entendres welcome, but everything passes PG-13. Short sentences. No exclamation marks. No corporate words (seamless, unlock, empower, leverage).
- Apolitical: tease nanny-AI and busybodies of every country, never a party.
- Open-source honesty: answer the sceptic directly ("Wait, what's the catch?"), admit limits, "fork us".
- Approved anchors:
  - "The Omni agent that doesn't *ominously* judge you."
  - "Ask the questions you'd never type on a work laptop."
  - "We don't kink-shame your prompts."
  - "Big models. Small rulebook."
  - "I solve cases. I don't judge them."
  - "Same question. Different *nerve*."
- Facts that copy must respect:
  - free beta sign-up, approved by hand: the 30 approved testers get the full plan free
  - skip the wait with the $1 trial: 10 days on the $50 plan, in straight away. Upgrading gives the new plan's full usage at once
  - no free plan outside the 30 beta seats
  - crypto now, cards soon
  - never trains on user chats
  - 18+ only
  - no encryption claims
  - competitor replies are labelled "illustrative" and checked before launch

### 10. Hebrew and RTL

- Hebrew mirrors the layout through logical properties. Paintings stay unflipped (text in a painting would read backwards, and characters keep their look).
- The Omni/ominous pun doesn't translate. Working Hebrew headline: "הסוכן שעושה הכול, ולא *שופט* אותך." (EXTRAPOLATED; needs a native-speaker pass).
- Display font switches to Frank Ruhl Libre under `html[lang=he]`. Body stays IBM Plex Sans Hebrew.

### 11. Do and don't

**Do**
- One painting per screen, framed as a plate or used as a full-bleed band.
- Texture on every painting and character (canvas plus grain).
- One rose italic word per headline. Ink-black primary buttons.
- Number the sections ("No. 1"), caption the figures ("Fig. 1").
- Glass cards over something worth blurring (painting, halftone, warm paper).

**Don't**
- No second accent colour, no gradients as a main surface, no neon, no purple tech palette.
- No real-person likeness, no copyrighted characters, no film or brand artwork, no flags or political symbols.
- No readable text inside paintings. No colour paintings (convert to the warm black-and-white tint).
- No animation without a reduced-motion fallback. No content that only appears on hover.
- No claims of encryption, enclaves or TEEs. No fake quotes from real companies presented as real.

### 12. Page-level extras (outside the shared token contract)

Open Design's `tokens.css` only accepts the shared schema tokens. Keep these brand extras in page CSS, not in `tokens.css`:

```css
:root{
  --ease-slink: cubic-bezier(.34,1.56,.64,1);   /* playful overshoot */
  --reveal-duration: 1000ms;                      /* scroll reveal */
  --rose-tint: rgba(163,68,95,.07);               /* OmniAgent column */
  --canvas: url("data:image/svg+xml;base64,…");   /* SVG turbulence .55/.07, soft-light */
  --noise: url("data:image/svg+xml;base64,…");    /* fine grain */
}
```

The full, working versions of these effects live in the reference HTML.


## 3. Coming-soon page content
- **Headline:** The Omni agent that doesn't *ominously* judge you.
- **Sub-headline:** Ask the questions you'd never type on a work laptop. Big open models, a small rulebook, and a memory for the stuff you actually care about.
- **Benefit lines:**
  1. No lecture mode.
  2. Big models. Small rulebook.
  3. Two modes for every model: Regular or Uncensored, your call.
- **Beta sign-up:**
  - Field: your email. Button: "Get on the list".
  - Small print: "Free beta, hand-picked: 30 seats. Grown-ups only (18+)."
  - After sending: "You're on the list. We'll email you. That's all we'll do."
  - Waiting screen: "You're in the queue. We hand-pick every beta seat, so give us a minute." When the seats are full: "All 30 free seats are taken. You're on the waitlist."
  - Skip card: "Can't wait? $1 gets you in today: ten days on the $50 plan." Button: "Skip the line for $1".
  - FAQ ("What's the catch?"): "Thirty free seats, and we pick them by hand. Can't wait? $1 gets you in today: ten days on the $50 plan. Crypto now, cards soon."
- **Footer:** "OmniAgent. Open source under GPL-3.0. Built by people who read the terms so you don't have to." Sign-off: "Liberty Leary, private eye. For hire. Not for judging."
- **Leary's line:** "I solve cases. I don't judge them."

## 4. Open questions
2. Upgrading mid-trial: are the unused trial days or the $1 credited?
3. Which beta testers get the $200 level, and which get $500?
4. The Hebrew view of the landing page still has about 55 English strings. Who translates them, and who does the native-speaker check?
5. Who checks the "illustrative" competitor replies and the compare table's "Check" cells before launch?
6. Is Didit the age-check vendor? Is NOWPayments the crypto processor? What's the turn cap per plan, and what do the $100 / $150 / $200 plans add?
7. Night edition (dark theme): now or later? App only, or the public site too?
8. "Twin First Dev", the reference Nir mentioned: what's the link? (UNKNOWN)

## 5. The Open Design prompt
The prompt is in `open-design-upload\PROMPT.md`. Upload every file in `open-design-upload\` (a flat folder) to a new Open Design project, then paste it. It applies the lessons from Tempo Flow's first round (see `open-design-upload\LESSONS-FROM-TEMPO.md`).
