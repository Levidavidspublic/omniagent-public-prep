import { expect, test } from "@playwright/test";

// The coming-soon set on a preview deployment. Nothing here writes data: the
// join form is only checked for being present and wired, not submitted.

const PAGES = [
  { path: "/", heading: /judge you/i },
  { path: "/terms", heading: /Terms, in plain words/i },
  { path: "/privacy", heading: /Privacy, without the fog/i },
  { path: "/cookies", heading: /Cookies, the short list/i },
  { path: "/plans", heading: /Plans and billing/i },
  { path: "/checkout", heading: /skip the line/i },
];

for (const { path, heading } of PAGES) {
  test(`coming-soon page ${path} loads with its headline`, async ({ page }) => {
    const response = await page.goto(`${path}?lang=en`, { waitUntil: "load" });
    expect(response, `no response from ${path}`).not.toBeNull();
    expect(response!.status(), `HTTP ${response!.status()} from ${page.url()}`).toBe(200);
    await expect(page).not.toHaveURL(/vercel\.com\/(login|sso)/);
    await expect(page.locator("h1").first()).toHaveText(heading);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
}

test("the landing page has a working-looking join form", async ({ page }) => {
  await page.goto("/?lang=en", { waitUntil: "load" });
  const form = page.locator("form.join");
  await expect(form).toHaveAttribute("action", "/api/waitlist");
  await expect(form.locator('input[type="email"]')).toBeVisible();
  await expect(form.getByRole("button", { name: "Get on the list" })).toBeEnabled();
});

test("Hebrew is a real right-to-left flip", async ({ page }) => {
  await page.goto("/terms?lang=he", { waitUntil: "load" });
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "he");
  await expect(page.locator("h1").first()).toContainText("תנאים");
});

test("the waiting screen is only for people who joined", async ({ page }) => {
  await page.goto("/waiting", { waitUntil: "load" });
  await expect(page).toHaveURL(/\/#join$/);
});

test("a plan shows a price or OPEN, and an OPEN plan cannot be bought", async ({ page }) => {
  await page.goto("/plans?lang=en", { waitUntil: "load" });
  const plans = page.locator("article.plan");
  await expect(plans).toHaveCount(6);
  for (const plan of await plans.all()) {
    const amount = (await plan.locator(".plan__amount").innerText()).trim();
    expect(amount).toMatch(/^(OPEN|\$\d+(\.\d{2})?|\d+(\.\d{2})? [A-Z]{3})$/);
    if (amount === "OPEN") {
      await expect(plan.locator(".plan__cta:not([disabled])")).toHaveCount(0);
    }
  }
});

test("the payment webhooks refuse an unsigned call", async ({ request }) => {
  const crypto = await request.post("/api/webhooks/nowpayments", { data: { payment_status: "finished" } });
  expect([401, 503]).toContain(crypto.status());
  const card = await request.post("/api/webhooks/whop", { data: { type: "payment.succeeded" } });
  expect([401, 503]).toContain(card.status());
});
