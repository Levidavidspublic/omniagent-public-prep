import assert from "node:assert/strict";
import { test } from "node:test";
import { insforgeGoogleOAuthRedirect } from "../data/config.ts";
import {
  guardInviteEmail,
  inviteBetaAllowsPath,
  inviteBetaEnabled,
  inviteEmailAllowed,
  isProductionRequest,
  oauthCallbackUserAllowed,
  parseInviteEmails,
  paymentSurfaceFor,
  paymentsOpen,
  protectedSessionAllowed,
  serverSurfaceInput,
  surfaceFor,
  verifiedInviteUserAllowed,
} from "../noir/surface.ts";
import {
  shellAccountView,
  shellBackend,
  shellDisplayName,
  shellIsPaid,
  shellMockUpgradeAllowed,
  shellModalShowsOtpForm,
  shellModalShowsPasswordForm,
  shellMountsInsforgeClient,
  shellRequiresSession,
  shellRouteIsPublic,
  shellSafeRefreshNext,
  shellSignInPath,
} from "./account.ts";

test("the runtime bridge reads the existing server-only beta allowlist setting", () => {
  const previousAllowlist = process.env.BETA_ALLOWLIST_EMAILS;
  const previousInviteSetting = process.env.OMNIAGENT_INVITE_EMAILS;
  try {
    process.env.BETA_ALLOWLIST_EMAILS = " Bridge@Test.Example, second@test.example ";
    process.env.OMNIAGENT_INVITE_EMAILS = "wrong-setting@test.example";
    assert.deepEqual(
      [...parseInviteEmails(serverSurfaceInput().inviteEmails)],
      ["bridge@test.example", "second@test.example"]
    );
  } finally {
    if (previousAllowlist === undefined) {
      delete process.env.BETA_ALLOWLIST_EMAILS;
    } else {
      process.env.BETA_ALLOWLIST_EMAILS = previousAllowlist;
    }
    if (previousInviteSetting === undefined) {
      delete process.env.OMNIAGENT_INVITE_EMAILS;
    } else {
      process.env.OMNIAGENT_INVITE_EMAILS = previousInviteSetting;
    }
  }
});

test("invite beta needs both production settings and honors coming-soon", () => {
  const list = { inviteEmails: " Ada@Example.com " };
  const optIn = { productionSurface: "invite-beta", ...list };
  assert.equal(surfaceFor({ vercelEnv: "production" }), "coming-soon");
  assert.equal(surfaceFor({ vercelEnv: "production", ...list }), "coming-soon");
  assert.equal(
    surfaceFor({ vercelEnv: "production", productionSurface: "invite-beta" }),
    "coming-soon"
  );
  assert.equal(surfaceFor({ vercelEnv: "production", ...optIn }), "app");
  assert.equal(surfaceFor({ host: "omniagent1.dev", ...optIn }), "app");
  assert.equal(
    surfaceFor({ vercelEnv: "production", override: "coming-soon", ...optIn }),
    "coming-soon"
  );
  assert.equal(
    inviteBetaEnabled({ vercelEnv: "production", override: "coming-soon", ...optIn }),
    false
  );
});

test("configured production hosts extend rather than replace the built-in hosts", () => {
  const productionHosts = " actual-antiquewhite-owl-13.hostingersite.com, Beta.Example ";
  assert.equal(
    isProductionRequest({ host: "actual-antiquewhite-owl-13.hostingersite.com", productionHosts }),
    true
  );
  assert.equal(isProductionRequest({ host: "unknown.example", productionHosts }), false);
  assert.equal(isProductionRequest({ host: "omniagent1.dev", productionHosts }), true);
});

test("invite lists normalize and only an unset non-production list stays open", () => {
  assert.deepEqual(
    [...parseInviteEmails(" ADA@example.com,invalid,ada@example.com,bob@EXAMPLE.com ")],
    ["ada@example.com", "bob@example.com"]
  );
  assert.equal(inviteEmailAllowed({ vercelEnv: "preview" }, "any@example.com"), true);
  assert.equal(inviteEmailAllowed({ host: "localhost:3000", inviteEmails: "" }, "a@b.co"), false);
  assert.equal(
    inviteEmailAllowed({ vercelEnv: "preview", inviteEmails: "invalid" }, "a@b.co"),
    false
  );
  assert.equal(
    inviteEmailAllowed(
      { vercelEnv: "preview", inviteEmails: " ADA@example.com " },
      "ada@example.com"
    ),
    true
  );
});

test("beta admits only a verified listed provider session", () => {
  const beta = {
    vercelEnv: "production",
    productionSurface: "invite-beta",
    inviteEmails: "ada@example.com",
  };
  assert.equal(verifiedInviteUserAllowed(beta, null), false);
  assert.equal(verifiedInviteUserAllowed(beta, { email: "ada@example.com" }), false);
  assert.equal(
    verifiedInviteUserAllowed(beta, { email: "stale@example.com", emailVerified: true }),
    false
  );
  assert.equal(
    verifiedInviteUserAllowed(beta, { email: " ADA@example.com ", email_verified: true }),
    true
  );
});

test("OAuth refuses a user outside the invite list on a configured production host", () => {
  const production = {
    host: "actual-antiquewhite-owl-13.hostingersite.com",
    productionHosts: "actual-antiquewhite-owl-13.hostingersite.com",
    productionSurface: "invite-beta",
    inviteEmails: "ada@example.com",
  };
  assert.equal(
    oauthCallbackUserAllowed(production, {
      email: "uninvited@example.com",
      emailVerified: true,
    }),
    false
  );
});

test("production sessions admit allowlisted or approved verified email and fail closed", async () => {
  const user = { email: "ada@example.com", emailVerified: true };
  assert.equal(await protectedSessionAllowed({ vercelEnv: "preview" }, user), true);
  assert.equal(await protectedSessionAllowed({ vercelEnv: "production" }, user), false);
  assert.equal(
    await protectedSessionAllowed(
      { vercelEnv: "production", productionSurface: "invite-beta", inviteEmails: "" },
      user
    ),
    false
  );
  assert.equal(
    await protectedSessionAllowed(
      {
        vercelEnv: "production",
        productionSurface: "invite-beta",
        inviteEmails: "ada@example.com",
      },
      user
    ),
    true
  );
  assert.equal(
    await protectedSessionAllowed(
      {
        vercelEnv: "production",
        productionSurface: "invite-beta",
        inviteEmails: "someone@example.com",
      },
      user,
      async (email) => email === "ada@example.com"
    ),
    true
  );
  assert.equal(
    await protectedSessionAllowed(
      {
        vercelEnv: "production",
        productionSurface: "invite-beta",
        inviteEmails: "someone@example.com",
      },
      user,
      async () => false
    ),
    false
  );
});

test("beta closes checkout even when live and closes legacy Firebase routes", () => {
  const beta = paymentSurfaceFor({
    host: "omniagent1.dev",
    productionSurface: "invite-beta",
    inviteEmails: "ada@example.com",
  });
  assert.equal(beta, "invite-beta");
  assert.equal(paymentsOpen(beta, "true"), false);
  for (const path of ["/checkout", "/api/checkout/card", "/firebase", "/api/firebase/magic-link"]) {
    assert.equal(inviteBetaAllowsPath(path), false, path);
  }
  assert.equal(inviteBetaAllowsPath("/page1"), true);
});

test("both OTP actions execute distinct callbacks only after invite admission", async () => {
  const denied = { vercelEnv: "production", productionSurface: "invite-beta", inviteEmails: "" };
  const admitted = {
    vercelEnv: "production",
    productionSurface: "invite-beta",
    inviteEmails: "ada@example.com",
  };
  let sendCalls = 0;
  let verifyCalls = 0;
  const send = async () => {
    sendCalls += 1;
    return "sent";
  };
  const verify = async () => {
    verifyCalls += 1;
    return "verified";
  };
  assert.equal(await guardInviteEmail(denied, "ada@example.com", send), "invite_only");
  assert.equal(await guardInviteEmail(denied, "ada@example.com", verify), "invite_only");
  assert.equal(sendCalls, 0);
  assert.equal(verifyCalls, 0);
  assert.equal(await guardInviteEmail(admitted, "ada@example.com", send), "sent");
  assert.equal(await guardInviteEmail(admitted, "ada@example.com", verify), "verified");
  assert.equal(sendCalls, 1);
  assert.equal(verifyCalls, 1);
});

test("refresh redirects accept only unambiguous same-origin relative paths", () => {
  assert.equal(shellSafeRefreshNext("/page1?tab=account"), "/page1?tab=account");
  assert.equal(shellSafeRefreshNext("/page1?next=%09&path=%5C"), "/page1?next=%09&path=%5C");
  assert.equal(shellSafeRefreshNext("/\t/evil.example"), "/");
  assert.equal(shellSafeRefreshNext("//evil.example/path"), "/");
  assert.equal(shellSafeRefreshNext("https://example.com/path"), "/");
  assert.equal(shellSafeRefreshNext("/%5c%5cevil.example"), "/");
  assert.equal(shellSafeRefreshNext("/safe/..//evil.example"), "/");
  assert.equal(shellSafeRefreshNext("/api/insforge/refresh?next=/page1"), "/");
});

test("unset or unknown backend stays on InsForge", () => {
  assert.equal(shellBackend(undefined), "insforge");
  assert.equal(shellBackend(""), "insforge");
  assert.equal(shellBackend("convex"), "insforge");
  assert.equal(shellBackend("firebase"), "firebase");
});

test("auth modals use email OTP on InsForge and never a password", () => {
  assert.equal(shellModalShowsPasswordForm("insforge"), false);
  assert.equal(shellModalShowsPasswordForm("firebase"), false);
  assert.equal(shellModalShowsOtpForm("insforge"), true);
  assert.equal(shellModalShowsOtpForm("firebase"), false);
});

test("Google OAuth is disabled by default and accepts only the exact HTTPS callback path", () => {
  assert.equal(insforgeGoogleOAuthRedirect({}), null);
  assert.equal(
    insforgeGoogleOAuthRedirect({
      NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED: "false",
      INSFORGE_OAUTH_REDIRECT_URL: "https://app.example/api/insforge/oauth/callback",
    }),
    null
  );
  assert.equal(
    insforgeGoogleOAuthRedirect({
      NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED: "true",
      INSFORGE_OAUTH_REDIRECT_URL: "http://app.example/api/insforge/oauth/callback",
    }),
    null
  );
  assert.equal(
    insforgeGoogleOAuthRedirect({
      NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED: "true",
      INSFORGE_OAUTH_REDIRECT_URL: "https://app.example/api/insforge/oauth/callback",
    }),
    "https://app.example/api/insforge/oauth/callback"
  );
});

test("the shell shows the profile name, then the email", () => {
  assert.equal(shellDisplayName({ fullName: "Ada", email: "ada@example.com" }), "Ada");
  assert.equal(shellDisplayName({ fullName: "  ", email: "ada@example.com" }), "ada");
  assert.equal(shellDisplayName({ email: "ada@example.com" }), "ada");
  assert.equal(shellDisplayName(null), "משתמש");
});

test("Firebase does not use the InsForge session, and only public routes stay open", () => {
  assert.equal(shellMountsInsforgeClient("insforge"), true);
  assert.equal(shellMountsInsforgeClient("firebase"), false);
  assert.equal(shellRequiresSession("insforge"), true);
  assert.equal(shellRequiresSession("firebase"), false);
  assert.equal(shellRouteIsPublic("/"), true);
  assert.equal(shellRouteIsPublic("/firebase"), true);
  assert.equal(shellRouteIsPublic("/firebase/chat"), true);
  assert.equal(shellRouteIsPublic("/api/firebase/magic-link"), true);
  assert.equal(shellRouteIsPublic("/api/insforge/whoami"), true);
  assert.equal(shellRouteIsPublic("/page1"), false);
  assert.equal(shellRouteIsPublic("/page2"), false);
  assert.equal(shellSignInPath("firebase"), "/firebase");
  assert.equal(shellSignInPath("insforge"), "/sign-in");
});

test("a profile is shown only for the signed-in user after it loads", () => {
  assert.deepEqual(shellAccountView(null, { uid: "ada", ready: true, profile: "Ada" }), {
    profileReady: true,
    profile: null,
  });
  assert.deepEqual(shellAccountView("grace", { uid: "ada", ready: true, profile: "Ada" }), {
    profileReady: false,
    profile: null,
  });
  assert.deepEqual(shellAccountView("ada", { uid: "ada", ready: false, profile: "Ada" }), {
    profileReady: false,
    profile: null,
  });
  assert.deepEqual(shellAccountView("ada", { uid: "ada", ready: true, profile: "Ada" }), {
    profileReady: true,
    profile: "Ada",
  });
});

test("only a paid user is paid, and neither shell can mock that from the client", () => {
  assert.equal(shellIsPaid("paid"), true);
  assert.equal(shellIsPaid("free"), false);
  assert.equal(shellIsPaid(undefined), false);
  assert.equal(shellMockUpgradeAllowed("insforge"), false);
  assert.equal(shellMockUpgradeAllowed("firebase"), false);
});
