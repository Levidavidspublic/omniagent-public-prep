# Firebase setup and Convex -> Firebase env mapping (OmniAgent)

Date: 2026-11-08. Amit's rules: Firebase is allowed; a change may move to production once it is proven in preview. Rule for names: "if Convex has A and Firebase has X, and X = A, use X".
Convex stays untouched until the Firebase rebuild is proven in preview.

## Firebase PREVIEW project
- Project ID: `omniagent-preview-20261106` (number 30473035383). Plan: Spark (no billing). Live project: none yet.
- Auth: initialised; provider Email (passwordless email link enabled, password allowed, `passwordRequired=false`). Covers today's Password provider and the magic-link target (HARD_RULES, O-AUTH #65). Authorized domains today: `localhost`, `omniagent-preview-20261106.firebaseapp.com`, `omniagent-preview-20261106.web.app`. Vercel preview hostnames must be added before email-link sign-in works on a preview URL (no wildcards).
- Firestore: `(default)`, Native mode, `europe-west3` (already created before this job; kept). Rules: `firestore.rules` in this repo (deny by default; `users/{uid}/**` owner-only), deployed to the preview project 2026-11-08 and tested (6/6 rule tests pass).
- Storage: not enabled. No Convex file storage is used by this repo, and a new default bucket needs the Blaze plan. Needs Amit if storage is ever required.
- Web app: `omniagent-preview-20261106-web` (config in Vercel preview env below).
- Server access: keyless. Vercel preview (project `omniagent`) -> Workload Identity pool `vercel-preview` / provider `vercel-oidc` (audience `https://vercel.com/amit-levins-projects`) -> service account `firebase-preview-admin@omniagent-preview-20261106.iam.gserviceaccount.com` (roles: `firebaseauth.admin`, `datastore.user`). No service-account keys exist. Verified 2026-11-08 from a preview function: OIDC -> STS -> impersonate -> list Auth users = PASS.

## Mapping (X = A)
- NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, NEXT_PUBLIC_FIREBASE_APP_ID = NEXT_PUBLIC_CONVEX_URL (web client config; public, set in Vercel preview)
- EXPO_PUBLIC_FIREBASE_API_KEY, EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN, EXPO_PUBLIC_FIREBASE_PROJECT_ID, EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET, EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, EXPO_PUBLIC_FIREBASE_APP_ID = EXPO_PUBLIC_CONVEX_URL (mobile; EAS env, not set yet; same values as the web app or a separate Android/iOS app)
- FIREBASE_PROJECT_ID (server) / GCP_PROJECT_ID (Vercel) = CONVEX_DEPLOYMENT
- GCP_PROJECT_NUMBER + GCP_WORKLOAD_IDENTITY_POOL_ID + GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID + GCP_SERVICE_ACCOUNT_EMAIL (keyless WIF, no secret) = CONVEX_DEPLOY_KEY
- Same GCP_* set, preview project = CONVEX_DEPLOY_KEY_TEST
- (none: Firebase token issuer is `https://securetoken.google.com/<FIREBASE_PROJECT_ID>`; HTTP handlers move to Vercel routes) = CONVEX_SITE_URL

Not Convex variables, unchanged: AI provider keys, Resend, Polar/RevenueCat, PostHog, BETA_*.
Superseded: FIREBASE_SERVICE_ACCOUNT_* keys (keyless WIF replaces them; do not create).

## Vercel PREVIEW env (project omniagent) - all set, verified clean 2026-11-08
NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, NEXT_PUBLIC_FIREBASE_APP_ID, GCP_PROJECT_ID, GCP_PROJECT_NUMBER, GCP_WORKLOAD_IDENTITY_POOL_ID, GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID, GCP_SERVICE_ACCOUNT_EMAIL.
Fix applied 2026-11-08: the five GCP_* values had a leading byte-order mark, which broke the token exchange; they were re-set clean.

## Run 2, 2026-11-08

- `GET /api/firebase/health` on preview deployment `omniagent-l97eu1pnl` returned ok, project `omniagent-preview-20261106`, listed 0 users, sender `firebase`.
- Mail sender: Firebase built-in. Resend runs only when the key and `RESEND_FROM_EMAIL` are both set. They are not both set on this preview.
- The sign-in page calls `POST /api/firebase/authorized-domain` for the preview host. Whether that host is now on the Auth allow list: UNKNOWN. The test trace has no response.
- Tighter rules are in git on the auth PR. On 2026-11-09 the emulator tests passed 6/6 against `demo-omniagent-preview`. The preview project `omniagent-preview-20261106` still has the owner-wide rule from 2026-11-08. Amit approved the release. It did not run from this machine. Production was not changed.
- Production was not changed.

## UNKNOWN
- Whether preview host `omniagent-l97eu1pnl-amit-levins-projects.vercel.app` was added to Auth authorized domains.
- Signed-in chat persistence. The signed-out chat page loaded. No message was saved.