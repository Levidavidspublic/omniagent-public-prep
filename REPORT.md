# Firebase preview, run 2

Verdict: the Firebase path works on the Vercel preview beside Convex. #172, #173, and #174 are merged. #175 is restacked and open. Production was not touched. Convex was not edited.

## PRs

| PR | Area | CI | Preview test | CodeRabbit | scope-guard |
|---|---|---|---|---|---|
| [#172](https://github.com/Levidavidspublic/omniagent/pull/172) | data-model doc | merged | green | green | green after the config label |
| [#173](https://github.com/Levidavidspublic/omniagent/pull/173) | email-link sign-in | merged | 2 passed on `d3d0db4` | skipped on that head | green |
| [#174](https://github.com/Levidavidspublic/omniagent/pull/174) | companion chat | merged | earlier head 3 passed; docs tip skipped | skipped | green after the restack |
| [#175](https://github.com/Levidavidspublic/omniagent/pull/175) | keyless infra | re-running on the restack | 4 passed on `79dc1f9` | skipped on the prior head | green after `firestore.rules` left the diff |

#168 and #169 stay open drafts. Their commit author is `Levidavidspublic@proton.me`. Not rebased.

No check named Jev appeared. Whether Jev is required: UNKNOWN. Not treated as a pass.

## What works on Firebase

Latest preview that Playwright finished: `https://omniagent-co7ej86b3-amit-levins-projects.vercel.app` (infra head `79dc1f9`, run 42509457399, 4 passed). An earlier pass was `https://omniagent-l97eu1pnl-amit-levins-projects.vercel.app`.

- Home page stays on Convex. Flag reads `convex (default)`.
- `/firebase` shows the email-link form. Placeholder only. No account was created.
- `/firebase/chat` asks for sign-in when signed out.
- `/firebase/infra` loads.
- `GET /api/firebase/health` returned `ok: true`, project `omniagent-preview-20261106`, `listed: 0`, `sender: firebase`. Keyless access works. No model was called.
- Mail sender on this preview is Firebase's built-in sender. Resend is used only when the key and the from address are both set. They are not both set.

## Test

| Check | Result |
|---|---|
| Path unit tests | 6 pass |
| Rules emulator, project `demo-omniagent-preview` | 6 pass |
| `pnpm --filter @app/web typecheck` and lint | pass |
| Preview Playwright, run 42509457399 on `79dc1f9` | 4 passed |
| Local browser without the bypass secret | Vercel login wall. The app itself was not opened from this machine. |
| Email-link click, reload of a saved chat, sign-out | not done. Needs the inbox. |

Screenshots from the passing preview run: `evidence/convex-home.png`, `evidence/firebase-signin.png`, `evidence/firebase-chat-signed-out.png`, `evidence/firebase-infra.png`.

## Done

- #172, #173, and #174 are merged. #175 is open against `integration` and links #178.
- Preview health proves the preview project and keyless Auth list.
- Convex files are unchanged.

## Needs Amit (AT), in order

1. Mark `DEEPINFRA_API_KEY`, `ABLITERATION_API_KEY`, and `NANOGPT_API_KEY` as Sensitive on the Vercel preview environment. Values were not read.
2. Click the Firebase sign-in email on the preview browser if you want the signed-in chat and profile read proven. This run did not open the mail.
3. The tighter `firestore.rules` are still not on `omniagent-preview-20261106`. Amit approved that preview-only release on 2026-11-09. Emulator tests passed 6/6 on `demo-omniagent-preview`. The release itself did not run: no Firebase login on this machine, and the dev vault has no GCP credential. The live rules remain the owner-wide rule from 2026-11-08.

## UNKNOWN

- Whether the preview host was added to Auth authorized domains. The sign-in page called `POST /api/firebase/authorized-domain`. The test trace did not record a response.
- Whether a check named Jev must pass before merge.
- Signed-in chat persistence. The signed-out page loaded. A saved message was not created.
