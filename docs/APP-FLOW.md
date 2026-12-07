# OmniAgent: 03 App flow

> **Version:** six-document set, 3 Oct 2026. Built from factory-v2 `03-APP-FLOW.md` (20 Sep), Amit's decisions of 1 to 3 Oct, the repo at `integration` @ 68b5c63, and the preview audit of 3 Oct.
> **Marks:** **UNKNOWN** = the sources do not say. **(EXTRAPOLATED)** = a fill by the doc writer, not a decision by Amit.
> Set: [00 Index](00-INDEX.md) · [01 PRD](01-PRD.md) · [02 TRD](02-TRD.md) · **03 App flow** · [04 UI brief](04-UI-BRIEF.md) · [05 Backend schema](05-BACKEND-SCHEMA.md) · [06 Roadmap](06-ROADMAP.md)

## 1. Shared flow (V1)

| Step | Route | What happens | Ticket |
|---|---|---|---|
| 1 | `/sign-up` and `/sign-in` | one email field → "Check your email" → Resend sends a magic link → the link opens a session. No password, no code | #65, #66, #67 |
| 2 | sign-up cap | at sign-up, if 30 testers already exist (`BETA_MAX_TESTERS`), the server refuses with `BETA_FULL` and the page shows "Beta is full". `api.beta.status` returns `{ full }` so the form can say so before sending | #92, #93 |
| 3 | 18+ and terms | a checkbox at sign-up: "I am 18 or older and accept the Terms and Privacy policy", with links. Without it the form does not submit | #99 to #102 |
| 4 | part entry | **UNKNOWN**: a switch inside one app, or two apps. V1 may ship one chat surface with the Spice persona always on (EXTRAPOLATED from #98's "no off flag") | — |
| 5 | `/chat` | the main surface. Send → the reply streams in → it survives a reload | #14, #96, #97 |
| 6 | `/settings` (EXTRAPOLATED name) | account, sign out, delete account | #107 |
| 7 | `/terms`, `/privacy`, `/cookies` | legal pages, English and Hebrew (drafts for a lawyer). Must open while signed out | #99 to #102 |

**Next week (not V1 this weekend):** open sign-ups, each new account approved by Amit by email; Turnstile before a link is sent (#63); phone sign-in.

## 2. Today versus planned (audit, 3 Oct)

| Route | Today on preview | Planned |
|---|---|---|
| `/` | template home page | entry: signed out → sign-in; signed in → `/chat` (EXTRAPOLATED) |
| `/sign-in`, `/sign-up` | **missing.** Middleware sends signed-out users to `/sign-in`, which returns 404 | magic-link form (#66, #67) |
| `(auth)` modals | password sign-in modals | removed for magic link (#66) |
| `/page1`, `/page2`, `/page3` | placeholders | removed or replaced; **UNKNOWN** |
| `/contact` | form that only logs to the console | **UNKNOWN** (not in a ticket) |
| `/terms`, `/privacy` | template pages (Privacy is a Hebrew template). Middleware only treats `/`, `/sign-in`, `/sign-up` as public, so signed-out visitors get redirected | EN+HE pages, public (#99 to #102) |
| `/checkout`, `/success` | Polar sandbox checkout; `PremiumGate` / `PaywallModal` with mock payments | after V1; whether to hide it for V1 is **UNKNOWN** |
| `/chat` | **missing** | #14, #96, #97 |
| Mobile `(auth)` index / sign-in / sign-up / paywall; `(authenticated)` index / page1 / page2 / settings | template screens, password sign-in | mobile magic link #68 (needs Amit) |

## 3. Chat turn (planned)

1. The user types and presses Send. The composer locks.
2. `chats.send` writes the user message and an empty assistant message with `status: "streaming"`, then schedules `chatAction.respond`.
3. The action runs the gate chain (02 TRD §4): auth → cap/allowlist → 18+ → `checkInput` → `SYSTEM_RULES` → `SPICE_PROMPT` → last 20 messages → provider.
4. Chunks are appended about every 200 ms. The client sees them through `useQuery(api.chats.messages)`.
5. `checkOutput` runs on the full text. Then the status is `done`, `blocked` or `error`. The composer unlocks.
6. Reload: the thread is read back from Convex, so nothing is lost.

## 4. Spice part (V1, if time allows)

v2 click-paths kept as the target, not this weekend's scope:

- **First run:** sign in → acknowledge → `/discover` → pick a character → `/chat/[chatId]` opens with the character's greeting.
- **Create a character:** `/studio` → fill gender, style, body, outfit, personality, relationship, up to three tags, voice → save writes ONE document → "Chat" opens a new chat with its system prompt.
- **Memory:** a stated fact appears in the memory panel; later sessions use it; the user can forget one or all, and export as markdown.
- **Modes:** Relationship and Roleplay. How the user switches is **UNKNOWN**.
- Self-harm handling: no methods, a pointer to help, no lecture, never continue a how-to roleplay.

`/discover`, `/studio`, `/chat/[chatId]` paths are (EXTRAPOLATED) from v2.

## 5. Work part (V1, if time allows)

- **First run:** sign in → acknowledge → `/chat` with an empty thread.
- **Model picker:** lists the approved models; never empty; one default. Default model **UNKNOWN**.
- **Turn cap:** a server counter; the turn after the cap gets a typed error with the reset time. Cap value **UNKNOWN**.
- **Own provider account (A9):** `/settings/providers` (EXTRAPOLATED) → Connect → provider sign-in. The whole path is **UNKNOWN** until Amit confirms the reading.

## 6. States

All rows (EXTRAPOLATED) unless a ticket names them.

| Screen | Empty | Loading | Error |
|---|---|---|---|
| Sign-in / sign-up | email field | "Sending link" | bad email: one sentence. Link expired: "Send a new link" |
| Check your email | "We sent a link to <email>." + resend | — | — |
| Beta full | — | — | "The beta is full. We will email you when a place opens." (`BETA_FULL`, #92) |
| Chat | one line + a suggested first message | streamed tokens; composer locked | `CHAT_NOT_CONFIGURED` / `CHAT_PROVIDER_ERROR`: "That model is not answering. Try again." The message stays in the box |
| Blocked | — | — | coarse code + one plain sentence; never the matched text. Self-harm: `SELF_HARM_REPLY` with a help line |
| Delete account | — | "Deleting" | one sentence + retry |
| Offline | — | — | banner; composer disabled; history readable |

## 7. Flow diagram

```mermaid
flowchart TD
  A[Open preview.omniagent1.dev] --> B{Signed in?}
  B -->|no| S[/sign-in or /sign-up: email only/]
  S --> CAP{"Fewer than BETA_MAX_TESTERS (30) testers?"}
  CAP -->|no| FULL[Beta is full]
  CAP -->|yes| AGE{18+ box ticked?}
  AGE -->|no| S
  AGE -->|yes| MAIL[Resend sends magic link]
  MAIL --> LINK[Click link: session]
  LINK --> CHAT
  B -->|yes| CHAT[/chat/]
  CHAT --> SEND[Send message]
  SEND --> G1{Auth OK?}
  G1 -->|no| E1[Refuse]
  G1 -->|yes| IN{checkInput: csam or self_harm?}
  IN -->|hit| BL[Blocked reply / SELF_HARM_REPLY]
  IN -->|ok| P[SYSTEM_RULES + SPICE_PROMPT + last 20 messages]
  P --> PR[Together or DeepInfra stream]
  PR --> OUT{checkOutput}
  OUT -->|hit| BL
  OUT -->|ok| DONE[Reply saved: survives reload]
```

## 8. Open questions

1. One app with a switch, or two apps? **UNKNOWN**
2. Do Discover, Studio and the memory panel ship in V1 or after? **UNKNOWN**
3. V1 turn cap value? **UNKNOWN**
4. Keep `/contact`, `/page1` to `/page3` and `/checkout` visible in V1? **UNKNOWN**

## 9. Sources

- factory-v2 `03-APP-FLOW.md` (20 Sep).
- Repo `integration` @ 68b5c63: `apps/web/app/`, `apps/web/middleware.ts`, `apps/mobile/app/`.
- `STATUS-2026-10-03.md` §3 (preview audit).
- Issues #14, #61 to #68, #92, #93, #96, #97, #98, #99 to #102, #107.
- Basic Memory "Weekend factory plan 2026-10-02", "Weekend goals 2026-10-02", "Next week — factory decisions and research 2026-10-03".
