# Polish loop: how every screen gets checked

**Verdict:** no screen is done until two things pass. First, the script (`verify/verify-polish.mjs`) passes every RULE check. Second, the eye check below scores 4 or more on every line. If a check fails, fix it and run again. After 3 rounds, stop and report what's still wrong.

**Where to run:** OpenCode on your PC, in the Open Design output folder (the one containing `screens/`). It's a command, with no localhost UI.

## One-time setup
- [ ] Copy the `verify/` folder and `reference/` next to the Open Design `screens/` folder.
- [ ] In `verify/`, run `npm install`, then `npm run setup` (downloads the test browser, about 130 MB, free).

## The loop (each batch)

1. **Run the script:** `npm run verify` in `verify/`. It writes `polish-report/report.md`, plus screenshots of every screen at desktop and phone width, in English and Hebrew, with motion on and with motion off.
2. **Read the report.** FAIL lines are RULE breaks: fix all of them. WARN lines are HEURISTICS: fix them, or write one line saying why not.
3. **Eye check.** Open the screenshots and score each line from 1 to 5. Anything under 4 gets fixed.
4. **Run again.** Stop when everything passes, or after round 3. Then report the remaining failures as `stuck`, with the last report attached.

## What the script checks

| Check | Type | Pass means |
|---|---|---|
| S01 identical to reference | RULE | English view: no 200px band differs by more than 0.5% of its pixels, page height within 2% (desktop and phone). The Hebrew view is only a WARN, because translating the leftover English strings changes some pixels |
| Tokens only | RULE | no raw hex colours in the screen file (they live in tokens.css) |
| Rose at most 2 per screen | RULE | at most 2 rose "uses" in any viewport-height slice. A repeated pattern (ticker marks, table dots) counts once |
| Accessibility | RULE | no serious or critical axe-core issues (contrast, labels, names, focusable scroll areas) |
| Focus ring | RULE | the first 12 controls all show a visible focus ring |
| Reduced motion | RULE | no animation running when reduced motion is on |
| No console errors | RULE | zero script errors |
| No sideways scroll | RULE | page is no wider than the screen at 390px and 1280px |
| Nothing cut off at the sides | RULE | no text or box pushed past the screen edge and clipped (real scrollers and marquees are fine) |
| Images | RULE | every image loads and has alt text |
| Hebrew view | RULE | `?lang=he` (or the page's language button) gives right-to-left layout with Hebrew text |
| Text visible with motion off | HEURISTIC | no faded-out text left behind when animations are off |
| Untranslated English in Hebrew | HEURISTIC | no stray English sentences in the Hebrew view (brand names are allowed with `lang="en"`) |

The reference page itself passes every RULE except "tokens only". That one is expected, because the reference is one file with its colours written inside it. The Open Design screens link `tokens.css` instead.

## Eye check (score 1–5, fix anything under 4)
- [ ] **Depth:** at least 3 visible layers (paper, painting or halftone, glass, cut-out or chips). Nothing looks flat.
- [ ] **Texture:** canvas texture on every painting and character, plus film grain. No smooth, plastic-looking images.
- [ ] **Type:** serif display with one rose italic word, clean sans body, lines 60–72 characters, no orphans in headlines.
- [ ] **Rhythm:** even section spacing, aligned edges, nothing crowded against the frame.
- [ ] **Motion feel:** with motion on, reveals fade in and back out, plates wipe, and nothing jumps or flashes.
- [ ] **Hebrew:** mirrored properly, chips and captions on the correct side, no flipped punctuation.
- [ ] **Copy:** cheeky, PG-13, facts correct (free beta approved by hand; $1 = 10 days on the $50 plan; crypto now, cards soon).
- [ ] **Matches S01:** the screen feels like it belongs to the same newspaper as the landing page.

## Known open items in the reference (not script failures)
- The Hebrew view still shows about 55 English strings (chips, ticker, demo, FAQ answers). They need translating, then a native-speaker check.
- Competitor replies are "illustrative" until each one is tested.
