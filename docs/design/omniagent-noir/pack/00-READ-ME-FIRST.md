# Read me first

**What this is:** everything you need to rebuild OmniAgent in the new "Noir Edition" look (8 Nov 2026, updated 15:30). Open Design builds plain HTML, which you then convert to TypeScript/React.

## What's in the folder

**For Open Design, upload only `open-design-upload\` (flat, everything it needs) and paste `open-design-upload\PROMPT.md`.** The rest of this folder is the full pack for you and your coding agents.


| File | What it's for |
|---|---|
| `DESIGN-OMNIAGENT-2026-11-08.md` | One-page summary: verdict, design, coming-soon copy, open questions, prompt |
| `open-design/omniagent-noir/` | The design package Open Design imports (DESIGN.md, tokens.css, manifest.json, paintings) |
| `RULES.md` | Hard rules, defaults and taste notes, plus the pre-ship checklist |
| `DESIGN-SCHEMA.json` | Tokens, 49 components, 21 screens, beta facts, HTML output rules |
| `PRD-OMNIAGENT-UI-2026-11-08.md` | Every screen, from the landing page through onboarding to the app, with its states |
| `open-design-upload\` | **The folder you upload to Open Design.** Flat, with the prompt (`PROMPT.md`), examples as HTML, text and PNG, the depth kit and the painting family |
| `OPEN-DESIGN-PROMPT.md` | Pointer to the new prompt |
| `VERIFY-POLISH.md` | The polish loop: what the script checks, plus the eye-check scorecard |
| `verify/` | The polish script (`verify-polish.mjs`). Run it with OpenCode |
| `reference/omniagent-coming-soon-reference-v6.html` | The landing page S01 must match. Open it in a browser |
| `examples/` | The front page plus 3 example screens (sign-in, waiting room, chat), built in the exact format Open Design must follow. All of them pass the polish script |
| `product-docs/` | What OmniAgent does: product brief v2, the PRD, app flow, data, roadmap (from GitHub) |
| `references/` | The reference sites and what to take from each, Nir's feedback, front-page screenshots |

**What changed in v6:**
- New beta wording.
- The rose is now `#a3445f`.
- The "Verify:" labels are ink instead of rose, to keep the rose at 2 per screen.
- The comparison table can be reached by keyboard on phones.

The old v5 file was moved to `_to_delete/`. Delete that folder whenever you like.

## How to use it
- [ ] Open the reference page in your browser and check it.
- [ ] In Open Design, open the "OmniAgent" project and import `open-design/omniagent-noir`.
- [ ] Upload every file in `open-design-upload\` to a new Open Design project.
- [ ] One time only: in `verify/`, run `npm install`, then `npm run setup`.
- [ ] Paste the prompt from `open-design-upload\PROMPT.md`. After each batch, check its score table and look at the screenshots.
- [ ] Answer the open questions in the summary file.

## Good to know
- The paintings marked "to-paint" in the PRD aren't made yet. Make them in Sogni on the Fast network, only while it shows "Included".
- Competitor answers on the landing page are illustrative. Check them before launch.
- The Hebrew view of the landing page still has about 55 English strings. Open Design is told to translate them, but they still need a native-speaker check.
- There are no secrets or keys in any of these files.
