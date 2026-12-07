import { expect, test } from "@playwright/test";

test("firebase sign-in page loads beside the Convex home page", async ({ page }) => {
  const home = await page.goto("/", { waitUntil: "load" });
  expect(home, "no response from the preview home page").not.toBeNull();
  expect(home!.status()).toBeLessThan(400);
  await expect(page).not.toHaveURL(/vercel\.com\/(login|sso)/);

  const firebase = await page.goto("/firebase", { waitUntil: "load" });
  expect(firebase, "no response from /firebase").not.toBeNull();
  expect(firebase!.status()).toBeLessThan(400);
  await expect(page).not.toHaveURL(/vercel\.com\/(login|sso)/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});
