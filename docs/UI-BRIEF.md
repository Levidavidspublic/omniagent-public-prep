# OmniAgent: 04 UI brief

> **Version:** six-document set, 3 Oct 2026. Built from factory-v2 `04-UI-BRIEF.md` (20 Sep), Amit's decisions of 1 to 3 Oct, and the repo at `integration` @ 68b5c63.
> **Marks:** **UNKNOWN** = the sources do not say. **(EXTRAPOLATED)** = a fill by the doc writer, not a decision by Amit.
> Set: [00 Index](00-INDEX.md) · [01 PRD](01-PRD.md) · [02 TRD](02-TRD.md) · [03 App flow](03-APP-FLOW.md) · **04 UI brief** · [05 Backend schema](05-BACKEND-SCHEMA.md) · [06 Roadmap](06-ROADMAP.md)

## 1. Scope for this weekend

Four screens matter: **sign-in / sign-up** (one email form), **check your email**, **chat**, and the **legal pages** (EN + HE). Discover, Studio and the memory panel are the v2 Spice targets and follow if time allows. The front-end lane is Cursor (weekend plan, 2 Oct).

"Works after sign-in" = every control on a page does its job. A button that does nothing is a fail. The screen inventory ticket is #94.

## 2. Design system

| Item | Decided | In the repo today |
|---|---|---|
| Components | shadcn primitives | `apps/web/components/ui`: button, card, dialog, input, label |
| Styling | Tailwind v4 (web), NativeWind (mobile) | Tailwind v4; NativeWind 4 |
| Shared UI package | v2: `packages/ui` | **not present**; whether to create it is **UNKNOWN** |
| Paid design system | undecided | — |
| Lint / format | Biome | Biome |

Small decorative pieces may come from uiverse (MIT). 21st.dev: licence **UNKNOWN**, do not use. FlyonUI: do not use.

## 3. Layout

All (EXTRAPOLATED) from v2. Phone-first.

| Screen | Web (1024px and up) | Phone |
|---|---|---|
| Sign-in / sign-up | one centred card: email field, 18+ checkbox (sign-up), Send link button, links to Terms and Privacy | same, full width |
| Check your email | one centred card with the address and a resend link | same |
| Beta full | one centred card, one sentence | same |
| Chat | left sidebar (new chat, history, settings) + thread centred at max 720px + composer pinned to the bottom | full width; sidebar as a sheet |
| Legal pages | one readable column; a language switch EN / HE; HE pages set `dir="rtl"` | same |
| Discover (Spice) | card grid, 4 across, search on top | 2 across |
| Studio (Spice) | one long form in sections, sticky Save | one section per screen height |
| Work chat header | model picker left, "turns used / cap" right | compressed |

If one app carries both parts, the part switch sits at the top of the sidebar, takes two taps and names the part in words (EXTRAPOLATED).

## 4. Tokens

| Token | Value | Status |
|---|---|---|
| Colour palette, dark or light default | **UNKNOWN** | placeholder; shadcn defaults |
| Type scale, spacing, radius, shadow | **UNKNOWN** | shadcn defaults |
| Font | Atkinson Hyperlegible | (EXTRAPOLATED carry-over from Tempo) |
| Base size | 17px | (EXTRAPOLATED carry-over) |
| Hebrew font | **UNKNOWN** | Atkinson Hyperlegible has no Hebrew glyphs, so a Hebrew fallback is needed (EXTRAPOLATED) |
| Theming | colours as CSS variables under `[data-part="spice"]` and `[data-part="work"]` | (EXTRAPOLATED) |

## 5. Components mapped to shadcn

| Component | Primitive | Note |
|---|---|---|
| Email form | `Input`, `Label`, `Button`, `Checkbox` | replaces the password modals (`Dialog`) |
| Check your email | `Card` | — |
| Beta full | `Card` or `Alert` | — |
| Chat thread | `ScrollArea` + a custom `MessageBubble` | the one custom piece |
| Streaming reply | `MessageBubble` with a "streaming" state | — |
| Composer | `Textarea`, `Button` | locked while a reply streams |
| Block, error, cap notice | `Alert` with icon AND text label | never colour alone |
| Toasts, loading | `Sonner`, `Skeleton` | — |
| Settings / delete account | `Card`, `AlertDialog` | delete asks once, in words |
| Legal language switch | `Tabs` or `ToggleGroup` | (EXTRAPOLATED) |
| Model picker (Work) | `Select`; `Command` past ten models | — |
| Character card / creator (Spice) | `Card`, `Form`, `Select`, `RadioGroup`, `ToggleGroup` (max three tags) | — |
| Memory panel | `Sheet`, `Card`, `DropdownMenu`, `Button` | — |

## 6. Accessibility

- Atkinson Hyperlegible, 17px base, line height 1.5 or more, no justified text (EXTRAPOLATED).
- Short labels, one idea per line. Errors say what happened and what to do next.
- Never signal by colour alone. Touch targets 44px or more. Visible focus rings. Full keyboard path through sign-in and chat.
- Streaming replies sit in an `aria-live="polite"` region (EXTRAPOLATED).
- Hebrew pages are right-to-left; mixed-direction text uses `dir="auto"` (EXTRAPOLATED).
- Respect `prefers-reduced-motion`. No emoji in product copy. Target WCAG 2.2 AA once colours exist.

## 7. Content rules

- Agent-made art and copy are SFW placeholders. No real-person likeness in any character art.
- No copy claims encryption, an enclave or a TEE.
- No marketing at V1: `noindex` on every page, no SEO metadata (A10). Whether `apps/landing` ships is **UNKNOWN**.
- The paywall (`PremiumGate`, `PaywallModal`, `/checkout`) is not part of V1. Whether to hide it this weekend is **UNKNOWN**.
- Legal pages are drafts for a lawyer and say so at the top (EXTRAPOLATED).

## 8. Still a placeholder

All colour and type values · one identity or two · character art source and licence · what to take from Candy AI, Character AI, Lovi, Dot, Genie, Lensa and Hana (v2 references; the mapping file was not attached: **UNKNOWN**) · every after-V1 screen.

## 9. Open questions

1. Mood, and dark or light by default? **UNKNOWN**
2. Do Atkinson Hyperlegible and 17px carry over from Tempo, and which Hebrew font? **UNKNOWN**
3. One visual identity or two? **UNKNOWN**

## 10. Sources

- factory-v2 `04-UI-BRIEF.md` (20 Sep).
- Repo `integration` @ 68b5c63: `apps/web/components/`, `apps/web/app/`.
- Issues #14, #66, #67, #94, #99 to #102.
- Basic Memory "Weekend factory plan 2026-10-02".
