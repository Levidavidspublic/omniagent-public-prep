# OmniAgent design rules (8 Nov 2026, R19–R24 added)

Verdict: these are the lines every screen must hold. They use Amit's own words:
- **RULE:** never broken unless this file is rewritten.
- **HEURISTIC:** the default. Override it per task only when the owner says so.
- **GUIDELINE:** an approximation. Switch to exact values in formal work.

Read with `open-design/omniagent-noir/DESIGN.md` (intent) and `tokens.css` (values).

## RULES (never break)

### Content and honesty
1. Nothing sexual involving minors, and no sexual content about real, identifiable people. Every character is an original adult.
2. No real-person likeness (painted or photographed), no copyrighted characters, no film, show or brand artwork. Pink Panther, Ron Swanson, Alex Ross and similar are mood words only and never appear in prompts or files.
3. No claims of encryption, an enclave or a TEE until that design ships.
4. Competitor replies (ChatGPT, stock models) are labelled "illustrative", and each one is tested in the real product before the page goes public.
5. Privacy promises appear only if they are true at launch. Today that's "We never train on your chats."
6. Pricing and beta facts (18+ only):
   - Beta sign-up is free, and the owner approves every seat by hand. The 30 approved beta testers get the full plan ($200–$500 level) free.
   - Skip the wait: the $1 trial lets anyone in straight away, with no approval. It lasts 10 days and comes with the $50 plan's usage.
   - Upgrading during the trial gives the new plan's full usage straight away (upgrade to $200, get $200).
   - There is no free plan outside the 30 beta seats. Payment is crypto now, cards soon.
7. Copy passes PG-13 everywhere on public pages. Adult content lives only behind age verification, inside the app.
8. Apolitical: no flags, party symbols or partisan jokes. The target is nanny-AI and busybodies of any country.

### Accessibility
9. WCAG 2.2 AA contrast for all text (checked palette in DESIGN.md §2). Never signal by colour alone.
10. `prefers-reduced-motion` turns off every animation, parallax, typing effect, grain and reveal, and all content stays visible.
11. Keyboard path and visible focus on every control. Touch targets ≥ 44px.
12. Hebrew renders right-to-left (`dir="rtl"`, `lang="he"`) using logical properties. Nothing breaks when mirrored.

### System integrity
13. `tokens.css` declares exactly the Open Design schema tokens. Brand extras go in page CSS (DESIGN.md §12), never in `tokens.css`.
14. The accent (`--accent`, smoky rose `#a3445f`) is used at most twice per screen.
15. Paintings are black and white, contain no readable text, and always carry the canvas texture and grain.

## HEURISTICS (defaults, override only on the owner's word)

1. One oil painting per screen, either as a framed plate (16:9, tilted 0.6°, "Fig. N" caption) or as a full-bleed band.
2. Primary buttons are ink-black pills. Secondary buttons are outlined. No accent-filled buttons.
3. One rose italic word per headline.
4. Sections are numbered ("No. 1 · Label") and their rule draws in on reveal.
5. Glass cards only sit over something worth blurring (painting, halftone, warm paper).
6. Scroll reveal: fade + 28px rise + 6px unblur, 1000ms, `cubic-bezier(0.16,1,0.3,1)`, fading out again on exit. Groups stagger 70–120ms.
7. Images come from Sogni on the Fast network while the cost shows "Included". If it shows a credit cost, stop and ask.
8. Stock photos only from free-licence libraries (Pexels), turned black and white and blurred if a real business name is visible.
9. The OmniAgent column lands last in every comparison.
10. Hero: cut-out Leary + giant outline word + 3 floating chips.

## GUIDELINES (approximate; exact in formal work)

1. Type scale ≈ 12 / 14 / 17 / 20 / 26 / 44 / 64 / 92px. Hero headline ≈ 6.4vw, capped at 92px.
2. Section padding ≈ 72 / 56 / 48px. Container ≈ 1240px.
3. Grain ≈ 9% opacity, canvas texture ≈ 85–90% soft-light.
4. Parallax depth ≈ 0.15 (back) to 1.3 (front chips), about 26px horizontal at the edges.
5. Ken Burns ≈ scale 1 → 1.08 over 18s. Ticker ≈ 46s per loop.
6. Body lines ≈ 60–72 characters.

## RULES, continued (16–24, never break)

### Build output
16. Open Design delivers plain HTML + CSS + a little vanilla JS (no framework), so it can be converted to TypeScript/React. Structure follows OPEN-DESIGN-PROMPT.md: one file per screen, `data-screen` / `data-component` / `data-state` attributes, `?lang=he` and `?state=` support, assets by relative path.
17. S01 is identical to `reference/omniagent-coming-soon-reference-v6.html`. `verify/verify-polish.mjs` checks this in 200px bands.
18. No screen counts as done until `verify-polish.mjs` passes every RULE check and the eye check in VERIFY-POLISH.md is done (3 rounds at most, then report what's left).

### Lessons from Tempo Flow (added 8 Nov, before OmniAgent's first round)
19. **Depth minimum.** Every hero has at least 6 planes. Every public and onboarding section has at least 3. App screens are quieter, not flat (DESIGN.md §13). Glass always sits over something worth blurring. *Why:* Tempo's first Open Design round came back "very, very, very flat". *Check:* the flatness check in EXAMPLES.md, side by side with the example at the same width.
20. **Paintings are a family, never one flat image.** Every painting uses one of the six forms in PAINTINGS.md (P1–P6): frame or band, canvas texture, grain, caption and its motion. Don't use the same painting twice on a page. The character always carries the canvas texture. *Why:* Tempo's signature art was drawn once, as a single plain shape.
21. **Review controls never cover the page.** Language, width, state and motion switches are URL switches or one strip above the page (at most 44px, not sticky). The black strip on the S01 example is a review strip and never goes into a product screen.
22. **No invented pages or copy.** No cover, hub or "review set" page with new headlines. Copy comes from the examples, the PRD and DESIGN.md §9. Anything new is marked EXTRAPOLATED.
23. **Copy the examples. Don't rebuild them from text.** A screen with an example matches it section for section, including the header and footer, card styles and spacing. For the rest, the closest example sets the pieces. Older headers or layouts from other docs never win.
24. **Prove you can see the examples, and self-check every page.** Before building, list which example files you can open (HTML, .html.txt or .png). If you can't open any, stop. After every page, run the self-check in PROMPT.md and record the score.

## Before any screen ships: checklist
- [ ] Contrast passes AA on paper and warm paper.
- [ ] Reduced motion: everything visible, nothing moves.
- [ ] Hebrew RTL checked on the same screen.
- [ ] Phone (390px): no sideways scroll, sidebar becomes a sheet.
- [ ] Accent used ≤ 2 times.
- [ ] The painting is black and white, textured, and has no readable text.
- [ ] Copy is PG-13 on public pages, with no encryption claim and no unchecked competitor quote.
- [ ] `verify-polish.mjs` passes every RULE check. The eye check in VERIFY-POLISH.md is done.
