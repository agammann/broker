import { expect, test } from "@playwright/test";

test("agent status and rotation respect the exact expiration instant", async ({ page }) => {
  const now = Date.UTC(2030, 0, 1);
  await page.clock.setFixedTime(now);
  await page.route("**/api/status", (route) =>
    route.fulfill({ json: { initialized: true, authenticated: true } }),
  );
  await page.route("**/api/state", (route) =>
    route.fulfill({
      json: {
        vault: { unlocked: false },
        accounts: [], grants: [], sessions: [], activity: [],
        agents: [
          { id: "a", label: "Due", expires: now },
          { id: "b", label: "Later", expires: now + 1 },
        ],
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Agents & grants" }).click();
  const due = page.getByRole("row").filter({ hasText: "Due" });
  const later = page.getByRole("row").filter({ hasText: "Later" });
  await expect(due).toContainText("Expired");
  await expect(due.getByText("Rotate credential")).toBeDisabled();
  await expect(later).toContainText("Active");
  await expect(later.getByText("Rotate credential")).toBeEnabled();
});
