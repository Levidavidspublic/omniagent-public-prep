import assert from "node:assert/strict";
import { test } from "node:test";
import { langDir, parseLang, resolveLang, translator } from "./lang.ts";
import {
  COMING_SOON_API,
  COMING_SOON_PAGES,
  comingSoonAllows,
  isNoirPage,
  paymentsOpen,
  surfaceFor,
} from "./surface.ts";

test("production is the coming-soon surface, whatever else is set", () => {
  assert.equal(surfaceFor({ vercelEnv: "production" }), "coming-soon");
  assert.equal(surfaceFor({ vercelEnv: "production", override: "app" }), "coming-soon");
  assert.equal(
    surfaceFor({ vercelEnv: "production", host: "preview.omniagent1.dev" }),
    "coming-soon"
  );
});

test("the live host names are coming-soon even if the environment name is missing", () => {
  assert.equal(surfaceFor({ host: "www.omniagent1.dev" }), "coming-soon");
  assert.equal(surfaceFor({ host: "omniagent1.dev" }), "coming-soon");
  assert.equal(surfaceFor({ host: "WWW.OMNIAGENT1.DEV:443" }), "coming-soon");
  assert.equal(surfaceFor({ vercelEnv: "preview", host: "www.omniagent1.dev" }), "coming-soon");
});

test("previews and local runs get the app; the override can only narrow", () => {
  assert.equal(surfaceFor({ vercelEnv: "preview", host: "preview.omniagent1.dev" }), "app");
  assert.equal(surfaceFor({ host: "localhost:3000" }), "app");
  assert.equal(surfaceFor({ vercelEnv: "preview", override: "coming-soon" }), "coming-soon");
  assert.equal(surfaceFor({ vercelEnv: "preview", override: "app" }), "app");
  assert.equal(surfaceFor({ host: "evil-www.omniagent1.dev.example.com" }), "app");
});

test("coming-soon lets through exactly the seven pages and its own server routes", () => {
  assert.deepEqual(
    [...COMING_SOON_PAGES],
    ["/", "/terms", "/privacy", "/cookies", "/waiting", "/plans", "/checkout"]
  );
  for (const path of [...COMING_SOON_PAGES, ...COMING_SOON_API]) {
    assert.equal(comingSoonAllows(path), true, path);
  }
  assert.equal(comingSoonAllows("/terms/"), true);
});

test("coming-soon denies sign-in, the app and everything it does not name", () => {
  const denied = [
    "/sign-in",
    "/sign-up",
    "/firebase",
    "/firebase/chat",
    "/api/firebase/magic-link",
    "/api/firebase/whoami",
    "/api/auth",
    "/chat",
    "/app",
    "/admin",
    "/verify-age",
    "/uncensored",
    "/contact",
    "/success",
    "/page1",
    "/plans/extra",
    "/checkout/failed",
    "/api/waitlist/export",
    "/api/webhooks",
    "/Terms",
    "//terms",
    "/terms/../admin",
  ];
  for (const path of denied) {
    assert.equal(comingSoonAllows(path), false, path);
  }
});

test("only the seven pages are Noir pages", () => {
  assert.equal(isNoirPage("/"), true);
  assert.equal(isNoirPage("/checkout"), true);
  assert.equal(isNoirPage("/api/waitlist"), false);
  assert.equal(isNoirPage("/firebase"), false);
});

test("paid plans are closed on coming-soon until the owner's switch is exactly true", () => {
  assert.equal(paymentsOpen("coming-soon", undefined), false);
  assert.equal(paymentsOpen("coming-soon", ""), false);
  assert.equal(paymentsOpen("coming-soon", "TRUE"), false);
  assert.equal(paymentsOpen("coming-soon", "1"), false);
  assert.equal(paymentsOpen("coming-soon", "true"), true);
  assert.equal(paymentsOpen("app", undefined), true);
});

test("language: the query wins over the cookie and anything unknown is English", () => {
  assert.equal(parseLang("he"), "he");
  assert.equal(parseLang("HE"), null);
  assert.equal(parseLang("fr"), null);
  assert.equal(resolveLang("he", "en"), "he");
  assert.equal(resolveLang("en", "he"), "en");
  assert.equal(resolveLang(null, "he"), "he");
  assert.equal(resolveLang("xx", "he"), "he");
  assert.equal(resolveLang(undefined, undefined), "en");
  assert.equal(langDir("he"), "rtl");
  assert.equal(langDir("en"), "ltr");
  assert.equal(translator("he")("Terms", "תנאים"), "תנאים");
  assert.equal(translator("en")("Terms", "תנאים"), "Terms");
});
