import { expect, test } from "@playwright/test";

test("companion chat page asks for Firebase sign-in", async ({ page }) => {
  const response = await page.goto("/firebase/chat", { waitUntil: "load" });
  expect(response, "no response from /firebase/chat").not.toBeNull();
  expect(response!.status()).toBeLessThan(400);
  await expect(page).not.toHaveURL(/vercel\.com\/(login|sso)/);
  await expect(page.getByRole("link", { name: "the Firebase page" })).toBeVisible();
});
