import { test, expect } from "@playwright/test";
import { fixture, ownerPassword, passphrase } from "../helpers.js";
import { ownerAccessDates } from "../owner-dates.js";
test("fresh installation: private setup, dashboard, unlock, enroll, verify, grant, revoke and lock", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  let injectedFailures = 0;
  let expectedFailures = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      if (expectedFailures && message.text().includes("status of 503")) {
        expectedFailures--;
        injectedFailures++;
      } else errors.push(message.text());
    }
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Keep control of account access" }),
  ).toBeVisible();
  await page
    .getByLabel("Private setup token")
    .fill("fixture-setup-token-not-a-real-secret-00000000000");
  await page.getByLabel("Owner password", { exact: true }).fill(ownerPassword);
  await page.getByLabel("Vault passphrase", { exact: true }).fill(passphrase);
  await page.getByLabel("Confirm vault passphrase").fill(passphrase);
  await page.getByRole("button", { name: "Create owner account" }).click();
  await expect(
    page.getByRole("heading", { name: "Overview", exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 1536, height: 1024 });
  await page.screenshot({
    path: testInfo.outputPath("broker-overview.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Unlock vault", exact: true }).click();
  await page.getByLabel("Vault passphrase", { exact: true }).fill(passphrase);
  await page
    .locator("form")
    .filter({ has: page.getByLabel("Vault passphrase", { exact: true }) })
    .getByRole("button", { name: "Unlock vault", exact: true })
    .click();
  await expect(page.getByText("◉ Vault unlocked")).toBeVisible();
  await page.getByRole("button", { name: "Accounts", exact: true }).click();
  await page.getByLabel("Account label").fill("Synthetic test account");
  await page.getByLabel("Account username").fill(fixture.username);
  await page.getByLabel("Account password").fill(fixture.password);
  await page
    .getByLabel("Authenticator secret or otpauth URI")
    .fill(fixture.totp);
  await page.getByRole("button", { name: "Save account privately" }).click();
  await expect(page.getByText("unverified", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Test connection" }).click();
  await expect(page.getByText("connected", { exact: true })).toBeVisible({
    timeout: 60000,
  });
  await expect(page.getByLabel("Account password")).toHaveValue("");
  await page
    .getByRole("button", { name: "Agents & grants", exact: true })
    .click();
  const accessDates = await page.evaluate(ownerAccessDates);
  await page.getByLabel("Agent name").fill("Fixture invoice reader");
  await page
    .getByLabel("Agent expires", { exact: true })
    .fill(accessDates.agentExpires);
  await page
    .getByRole("button", { name: "Register agent", exact: true })
    .click();
  await expect(page.getByLabel("New agent credential")).toHaveValue(/.+/);
  await page.getByRole("button", { name: "Dismiss credential" }).click();
  await page
    .getByLabel("Agent", { exact: true })
    .selectOption({ label: "Fixture invoice reader" });
  await page
    .getByLabel("Account", { exact: true })
    .selectOption({ label: "Synthetic test account" });
  const startsLocally = await page.getByLabel("Access starts").inputValue();
  const minutesFromNow = await page.evaluate(
    (value) => Math.abs(Date.now() - new Date(value).getTime()) / 60000,
    startsLocally,
  );
  expect(minutesFromNow).toBeLessThan(2);
  await page.getByLabel("Access starts").fill(accessDates.accessStarts);
  await page.getByLabel("Access expires").fill(accessDates.accessExpires);
  await page.getByRole("button", { name: "Create grant", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Revoke grant" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Approvals", exact: true }).click();
  const revoke = page.getByRole("button", { name: "Revoke grant" });
  page.once("dialog", (d) => d.dismiss());
  await revoke.click();
  await expect(revoke).toBeEnabled();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Revoke grant" }).click();
  await expect(
    page.getByRole("button", { name: "Revoke grant" }),
  ).toBeDisabled();
  for (const name of ["Approvals", "Sessions", "Activity"] as const) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  await page
    .getByRole("button", { name: "Vault & maintenance", exact: true })
    .click();
  const backupDownload = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download encrypted backup", exact: true })
    .click();
  const backupFile = await (await backupDownload).path();
  expect(backupFile).not.toBeNull();
  await page.getByRole("button", { name: "Lock vault now" }).click();
  await expect(page.getByText("Your vault is locked")).toBeVisible();
  await page.getByLabel("Encrypted backup file").setInputFiles(backupFile!);
  await page.getByLabel("Backup vault passphrase").fill(passphrase);
  await page.getByLabel("Type RESTORE to replace current data").fill("RESTORE");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page
    .getByRole("button", { name: "Restore backup", exact: true })
    .click();
  await expect(
    page.getByText("Backup restored. Sign in again.", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Vault & maintenance", exact: true }),
  ).toBeVisible();
  let capturedStatus!: () => void;
  let releaseOldStatus!: () => void;
  let oldStatusFinished!: () => void;
  let firstStatusFailure!: () => void;
  const oldStatusCaptured = new Promise<void>((resolve) => {
    capturedStatus = resolve;
  });
  const releaseOld = new Promise<void>((resolve) => {
    releaseOldStatus = resolve;
  });
  const oldFinished = new Promise<void>((resolve) => {
    oldStatusFinished = resolve;
  });
  const statusFailed = new Promise<void>((resolve) => {
    firstStatusFailure = resolve;
  });
  let failState = true;
  let holdOldStatus = true;
  let statusFailuresRemaining = 2;
  await page.route("**/api/state", async (route) => {
    if (!failState) return route.continue();
    failState = false;
    expectedFailures++;
    await route.fulfill({ status: 503, json: { code: "fixture_unavailable" } });
  });
  await page.route("**/api/status", async (route) => {
    if (holdOldStatus) {
      holdOldStatus = false;
      const response = await route.fetch();
      capturedStatus();
      await releaseOld;
      try {
        await route.fulfill({ response });
      } catch {
        /* The old request was aborted. */
      }
      oldStatusFinished();
    } else if (statusFailuresRemaining > 0) {
      statusFailuresRemaining--;
      expectedFailures++;
      await route.fulfill({
        status: 503,
        json: { code: "fixture_unavailable" },
      });
      firstStatusFailure();
    } else await route.continue();
  });
  await oldStatusCaptured;
  let restoring = false;
  let pollsDuringRestore = 0;
  page.on("response", (response) => {
    if (restoring && new URL(response.url()).pathname === "/api/state")
      pollsDuringRestore++;
  });
  // The server revokes the old session before its response reaches the UI.
  // Keep that response in flight for longer than the five-second poll interval.
  await page.route("**/api/vault/restore", async (route) => {
    const response = await route.fetch();
    restoring = true;
    await new Promise((resolve) => setTimeout(resolve, 6500));
    await route.fulfill({ response });
    restoring = false;
  });
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Restore backup", exact: true })
    .click();
  await statusFailed;
  await expect(page.getByRole("status")).toHaveText("fixture unavailable");
  await expect(page.getByRole("heading", { name: "Overview" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible(
    { timeout: 25000 },
  );
  releaseOldStatus();
  await oldFinished;
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
  expect(pollsDuringRestore).toBe(0);
  expect(injectedFailures).toBe(3);
  await page.getByLabel("Owner password", { exact: true }).fill(ownerPassword);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Overview", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  const resumedPoll = await page.waitForResponse(
    (response) => new URL(response.url()).pathname === "/api/state",
    { timeout: 10000 },
  );
  expect(resumedPoll.status()).toBe(200);
  const failedPoll = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/state" &&
      response.status() === 503,
    { timeout: 10000 },
  );
  const authenticatedStatus = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/status" &&
      response.status() === 200,
    { timeout: 10000 },
  );
  failState = true;
  await failedPoll;
  await authenticatedStatus;
  await expect(page.getByRole("alert")).toHaveText(/fixture unavailable/);
  const recoveredPoll = await page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/state" &&
      response.status() === 200,
    { timeout: 10000 },
  );
  expect(recoveredPoll.status()).toBe(200);
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(injectedFailures).toBe(4);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Overview", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("broker-mobile.png"),
    fullPage: true,
  });
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(
      page.getByRole("button", { name: "Sign out", exact: true }),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
});
