---
name: omniagent-noir
description: Build or extend OmniAgent Noir Edition, the 1920s-newspaper product look used across the 67-screen single-file site. Use when adding a screen, changing copy, restyling a card, or re-exporting the site.
---

# OmniAgent Noir Edition

A white-paper, 1920s-newspaper product site. Italic serif display, black-and-white oil paintings, ink-pill buttons, one smoky-rose accent. Every screen is a self-contained document; all of them ship inside one navigable HTML file.

## 1. Non-negotiables

- Start from the shared system. Do not invent a new visual language per screen.
- One painting per screen. Never a grey placeholder box, never two paintings on the same page.
- Rose `#a3445f` at most twice per screen, always as text, rule, border or focus ring. Never a filled rose button.
- Primary action is an ink-black pill; secondary is an outline pill.
- Paper is `#fbfaf7`, cards are `#ffffff`, warm bands are `#f2efe8`. No purple or blue gradients, no gradient text.
- Adult content stays behind an age check and an explicit opt-in. PG-13 everywhere else.
- Never claim encryption, uptime percentages, vendor names or model abilities the build cannot keep.
- No invented prices, limits, dates or testimonials. If a number is unknown, write OPEN or omit it.
- Magic links only. No password fields.
- Hebrew is a real direction flip (`?lang=he`), not a translation strip.

## 2. Tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `#fbfaf7` | paper ground |
| `--surface` | `#ffffff` | cards, inputs |
| `--surface-warm` | `#f2efe8` | quiet bands, table heads |
| `--fg` | `#111111` | ink, primary pill |
| `--muted` | `#4a4a4a` | body copy, meta |
| `--border` | `rgba(17,17,17,.14)` | hairlines |
| `--accent` | `#a3445f` | smoky rose, budgeted |
| `--font-display` | Instrument Serif | headlines, figures |
| `--font-body` | IBM Plex Sans Hebrew | running text |
| `--font-mono` | IBM Plex Mono | labels, timestamps, codes |
| `--halftone` | radial dot | print texture |

Type scale: 12 / 14 / 17 / 20 / 26 / 44 / 64 / 92. Display leading 0.95, body 1.6, measure 60–72 characters. Headlines carry one rose italic word, not a coloured phrase.

Space on a 4-point grid: 4 8 12 16 20 24 32 48. Section rhythm 72 / 56 / 48. Container 1080–1240, gutters 40 / 24 / 20. Radius: 4 plates, 12 inputs and cards, 18–20 sheets, pill buttons.

## 3. The screen recipe

A finished screen has seven layers, back to front:

1. **Scene plane.** A painting, `object-fit: cover`, cropped off-centre, slowly scaling 1 → 1.08 over 18 s.
2. **Print treatment.** A paper wash from the reading side, halftone dots, a light shaft from the top-left, an inset vignette, 9% grain. The painting must sit behind content, never in a thumbnail frame.
3. **Outline word.** One giant display word from the headline, low opacity, bleeding off an edge. Never readable as a button.
4. **Top bar.** Brand left, four nav items centred, language and screens chips right. Sticky, hairline bottom, soft shadow.
5. **Sheet.** The paper panel: 1080 wide, centred, 1 px border, layered inset highlight and long cast shadow, 22 px glass blur, ±1.5° pointer tilt. The sheet is the only raised surface.
6. **Content.** Cards, tables, lists and plates inside the sheet. Cards lift 2 px on hover and press down 1 px when clicked. Plates keep `Fig. N` captions.
7. **Footer caption.** One mono line naming the plate and what it means.

When the sheet is dark (voice mode, late-night states), the same recipe runs on `#141413` with warm text; the paper tokens stay untouched.

## 4. Components

Masthead, kicker (`Group · /route`), centred headline and lede, ink/outline pills, glass cards, hairline lists, tags, chips, fields, checkboxes, toggles, bubbles, plates, player, stat blocks, tables, accordion, dropzone, toast, state boxes.

Rules of thumb:

- Cards are white with a hairline, not floating glass over nothing.
- Lists are hairlines plus generous row padding; hover only changes the paper tone.
- Tables use mono uppercase heads, warm head band, hairline rows. On phones each row becomes its own card with `data-label` values.
- Destructive actions are outline pills in danger tone, never filled. They ask once, in words.
- Empty states give one plain sentence and one action; no illustration needed.

## 5. Motion

Reveal once per screen: fade, 16 px rise, slight scale and a 3 px unblur, 740 ms, staggered 60 ms per block. Scroll and pointer parallax cap at 12 px. Ken Burns on paintings only. Buttons are magnetic at most 1 px; no bouncing.

`prefers-reduced-motion: reduce` stops everything and leaves every layer visible. No page-turn animation, no countdown seconds, no hover lift on touch devices.

## 6. States

Each screen supports `?state=` where the flow needs it: idle, loading, empty, error, blocked, saving, saved, declined, approved, expired, offline.

- Error: what happened, what to do, one sentence each. No stack traces, no "Error:".
- Blocked: a code plus a plain sentence. Self-harm answers point to help first.
- Success: quiet toast, no exclamation marks.
- Empty: one line and one button.
- Destructive confirm: asks once, focus lands on the safe choice, Escape closes.

## 7. Copy and truth

Beta facts, in this order: a beta seat is free and approved by hand; thirty seats get the full $200–$500 plan for the beta; $1 buys ten days with the $50 plan's usage; upgrading mid-trial starts the new plan's usage at once; there is no free plan outside the thirty seats; crypto now, cards soon; unused trial days on upgrade is OPEN.

Privacy line, and the only one: "We never train on your chats."

The hard lines: no sexual content involving minors, no real people in adult content, no weapons or harm instructions, no sexualised characters presented as minors. State them plainly; do not moralise.

Competitor columns are illustrative, not benchmarks. Do not print competitor prices.

## 8. Hebrew

`?lang=he` flips `dir` and uses Frank Ruhl Libre for display, IBM Plex Sans Hebrew for body. Use logical properties (`margin-inline`, `inset-inline`) so nothing mirrors by hand. Buttons, chips and table heads are translated; codes, emails and money stay LTR. Hebrew copy is still awaiting a native-speaker pass.

## 9. How the site is packaged

`index.html` is the whole site: a shell with an iframe, a JSON map of every screen document, a hash router (`#/O-13`), a message bridge for in-screen links, a searchable directory overlay, and a HUD. Screens are full documents, not fragments, so each one can be lifted out or opened alone.

`omniagent-all-screens.html` is the portable export: identical shell with every painting inlined as a data URI. One file, no `assets` folder, works offline apart from Google Fonts.

Do not edit the export by hand. Edit the source screens, rebuild, then re-export.

## 10. Screen map

**Site** — 47 Home `/home` · 48 Pricing `/pricing` · 49 Compare `/compare` · 50 About `/about` · 51 FAQ `/faq` · 52 Changelog `/changelog` · 53 Trust and safety `/trust` · 54 Creator programme `/for-creators` · 55 Contact `/contact`

**Phase 1** — 01 Landing `/` · 02 Terms `/terms` · 03 Privacy `/privacy` · 04 Cookies `/cookies` · 05 Sign in `/sign-in` · 06 Check your email `/check-email` · 07 Link callback `/auth/callback` · 08 Waiting `/waiting` · 12 App shell `/app` · 13 Chat `/chat` · 22 Settings `/settings` · 23 Plans and billing `/plans` · 24 Checkout `/checkout` · 26 Owner approvals `/admin`

**Phase 2** — 09 Welcome `/welcome` · 10 Age verification `/verify-age` · 14 Source card `/chat/source` · 15 Deep Research `/research` · 16 Research report `/research/report` · 18 Persona Discover `/discover` · 19 Persona detail `/personas/companion` · 20 Memory `/chat/memory` · 25 Not found `/404` · 27 Plan grants `/admin/grants` · 28 Block events `/admin/blocks`

**Phase 3 / Gen 1** — 11 Uncensored gate `/uncensored` · 17 Council `/council` · 21 Voice `/voice` · 29 API keys `/settings/api` · 30 API placeholder `/api`

**Gen 1** — 31 Persona Studio `/studio` · 32 Group chat `/chat/table` · 33 Photos `/photos` · 34 Video clips `/video` · 35 Drama player `/drama` · 36 Drama author `/drama/new` · 37 Notebooks `/notebooks` · 38 Capabilities `/capabilities`

**Later** — 39 Own provider `/settings/providers` · 40 Creator dashboard `/creators` · 41 Live call `/live` · 42 Render queue `/renders` · 43 Provenance `/provenance` · 44 Report dialog `/report` · 45 Drama marketplace `/dramas` · 46 Comic reader `/comics`

**Account** — 56 Dashboard `/dashboard` · 57 Usage `/usage` · 58 Security and sessions `/settings/security` · 59 Checkout failed `/checkout/failed` · 60 Upgrade required `/upgrade` · 61 Trial ending `/trial-ending`

**Console** — 62 Overview `/admin/overview` · 63 Seat detail `/admin/seats/demo-seat`

**System** — 64 Server error `/500` · 65 Offline `/offline` · 66 Maintenance `/maintenance` · 67 Rate limited `/rate-limited`

## 11. Adding a screen

1. Pick the group and the next free id. Pick a painting not already used on that page; reuse across pages is fine.
2. Write the kicker, one headline with a single rose italic word, one lede under 30 words.
3. Choose the layout: sheet for public and system pages, wide sheet for tables and dashboards.
4. Build content from existing components. Add a component only if it will be used twice.
5. Add `?state=` handling if the screen has real states. Never fake a backend result.
6. Add Hebrew for the headline and lede at minimum.
7. Check 1280 and 390: no sideways scroll, no clipped table, tap targets 44 px, focus visible.
8. Check the rose budget, the one-painting rule, and every number against the beta facts.
9. Rebuild the shell, then re-export the single file.
10. Open the directory, click the new screen, and walk one in-page link and one back link.

## 12. Quick checklist

- [ ] One painting, treated, behind content
- [ ] One rose word, no filled rose
- [ ] Ink primary, outline secondary
- [ ] Headline is a sentence, not a slogan stack
- [ ] Numbers and claims are documented or marked OPEN
- [ ] Adult lane closed unless the gate passed
- [ ] Hebrew direction flip works
- [ ] Keyboard, focus, Escape, reduced motion
- [ ] 390 and 1280 clean
- [ ] Screen appears in the directory and routes correctly
