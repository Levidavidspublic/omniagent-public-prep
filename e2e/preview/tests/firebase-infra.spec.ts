import { expect, test } from "@playwright/test";

test("infra page and keyless health check the preview project", async ({ page, request }) => {
  const response = await page.goto("/firebase/infra", { waitUntil: "load" });
  expect(response, "no response from /firebase/infra").not.toBeNull();
  expect(response!.status()).toBeLessThan(400);
  await expect(page).not.toHaveURL(/vercel\.com\/(login|sso)/);
  await expect(page.getByRole("heading", { name: "Infra" })).toBeVisible();

  const health = await request.get("/api/firebase/health");
  const raw = await health.text();
  expect(health.status(), raw).toBe(200);
  const body = JSON.parse(raw) as { ok?: boolean; projectId?: string; sender?: string };
  expect(body.ok).toBe(true);
  expect(body.projectId).toBe("omniagent-preview-20261106");
  expect(["firebase", "resend"]).toContain(body.sender);
});
