import { expect, test } from "@playwright/test";

const hebrewEmailError = "זאת לא נראית כמו כתובת מייל.";

const languages = [
  {
    locale: "en",
    email: "Email address",
    submit: "Get on the list",
    sending: "Joining the waitlist…",
    error: "That doesn't look like an email address.",
  },
  {
    locale: "he",
    email: "כתובת דוא״ל",
    submit: "הכניסו אותי לרשימה",
    sending: "מצטרפים לרשימת ההמתנה…",
    error: hebrewEmailError,
  },
] as const;

for (const { locale, email, submit, sending, error } of languages) {
  test(`the ${locale} waitlist form announces progress and links email errors`, async ({
    page,
  }) => {
    let reportEmailError: () => void = () => {};
    const holdResponse = new Promise<void>((resolve) => {
      reportEmailError = resolve;
    });
    const emails: string[] = [];
    await page.route("**/api/waitlist", async (route) => {
      expect(route.request().method()).toBe("POST");
      const fields = route.request().postDataJSON();
      expect(fields.hp_extra).toBe("");
      emails.push(fields.email);
      if (emails.length === 1) {
        await holdResponse;
        await route.fulfill({ status: 400, json: { error: "email" } });
      } else {
        await route.fulfill({ json: { ok: true } });
      }
    });
    await page.route("**/waiting", (route) => route.fulfill({ body: "Waiting" }));

    await page.goto(`/?lang=${locale}`);
    const form = page.locator("form.join");
    const input = form.getByRole("textbox", { name: email, exact: true });
    const button = form.getByRole("button", { name: submit, exact: true });
    const panel = page.locator("#join");
    const progress = panel.getByRole("status");
    const alert = panel.getByRole("alert");

    try {
      await input.fill("example@example.test");
      await input.press("Enter");
      await expect(progress).toHaveText(sending);
      await expect(button).toBeDisabled();

      reportEmailError();
      await expect(alert).toHaveText(error);
      await expect(input).toHaveAttribute("aria-invalid", "true");
      await expect(input).toHaveAccessibleDescription(error);
      await expect(button).toBeEnabled();
      await expect(progress).toBeEmpty();

      await input.fill("corrected@example.test");
      await expect(alert).toHaveCount(0);
      await expect(input).not.toHaveAttribute("aria-invalid", "true");
      await expect(input).not.toHaveAttribute("aria-describedby");
      await input.press("Enter");
      await expect(page).toHaveURL(/\/waiting$/);
      expect(emails).toEqual(["example@example.test", "corrected@example.test"]);
    } finally {
      reportEmailError();
    }
  });
}

test.describe("waitlist without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a server-returned email error stays associated with the field", async ({ page }) => {
    await page.route("**/api/waitlist", async (route) => {
      expect(route.request().method()).toBe("POST");
      const fields = new URLSearchParams(route.request().postData() ?? "");
      expect(fields.get("email")).toBe("example@example.test");
      expect(fields.get("hp_extra")).toBe("");
      await route.fulfill({
        status: 303,
        headers: { location: "/?join=email#join" },
      });
    });
    await page.goto("/?lang=he");
    const input = page.getByRole("textbox", { name: "כתובת דוא״ל", exact: true });
    await input.fill("example@example.test");
    await input.press("Enter");
    await expect(page).toHaveURL(/\/\?join=email#join$/);
    const alert = page.locator("#join").getByRole("alert");
    await expect(alert).toHaveText(hebrewEmailError);
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(hebrewEmailError);
  });
});
