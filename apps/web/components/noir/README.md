# Noir screens

The OmniAgent Noir Edition screens, converted from the Open Design export
(`OmniAgent-Every-Screen.html`, 67 screens in a web and a mobile edition).
`DESIGN.md` (in the design folder, not in this repo) is the rule book.

## What is here

| Screen | Route | Component |
|---|---|---|
| O-01 Landing / coming soon | `/` | `landing/LandingScreen.tsx` |
| O-02 Terms, O-03 Privacy, O-04 Cookies | `/terms`, `/privacy`, `/cookies` | `legal/LegalScreen.tsx` |
| O-08 Waiting for approval | `/waiting` | `waiting/WaitingScreen.tsx` |
| O-23 Plans and billing | `/plans` | `plans/PlansScreen.tsx` |
| O-24 Crypto checkout and result | `/checkout` | `checkout/CheckoutScreen.tsx` |

The pages live in `app/(noir)/`, which has its own root layout, so none of the
old template's styles reach these screens.

## How a screen was converted

- Markup: the screen's HTML, turned into JSX as it stands. Each screen is a
  server component; copy is not paraphrased.
- Styles: the screen's own stylesheet (`<screen>.css`), unchanged apart from
  image paths and one block at the end with the phone rules from the mobile
  edition. Paintings are plain files in `public/noir/`.
- Open Design chrome is gone: the `#od:` link bridge, the screen index, the
  review strip, the `@@ART@@` and `@@QS@@` placeholders, and the mobile app tab bar.
- Hebrew: every `data-he` string became `t(english, hebrew)`. The page is
  rendered in one language on the server, with `<html lang dir>` set to match,
  so Hebrew is a real right-to-left page. `?lang=he` switches; the choice is
  kept in the `oa_lang` cookie.
- States: `data-state` blocks are rendered only when they are the current
  state, and the state comes from real data. On previews (never on production)
  `?state=<name>` shows a state as drawn, for design review.
- Motion: `shared/effects.ts` and the `*Effects.tsx` files are the export's
  scripts, ported one for one. Everything stands still under
  `prefers-reduced-motion`.

## Where the build departs from the drawn screen, and why

- Plans and Checkout are app-shell screens. Their sidebar (new case, history,
  agents, model picker) and the top-bar model and mode controls belong to the
  signed-in app. The coming-soon surface has no app, so `shared/PublicShell.tsx`
  leaves them out and puts the brand in the top bar.
- Sample data is not rendered: no demo address, no "1 of 2" confirmations, no
  usage figures, no "Preview" or "Test mode" badges. Where a number is unknown
  the screen says OPEN.
- Every plan price is OPEN until a Whop plan carries it (`lib/payments/plans.ts`).
  The one decided price is the $1 trial for 10 days.
- The sentences added to the design's copy are all in `lib/noir/copy.ts`.
