// Run with the dev server running; PLAYWRIGHT_MODULE may point to an existing install.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { loadEnv } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.TEST_URL || "http://127.0.0.1:5173";
const password = loadEnv("development", process.cwd()).VITE_ADMIN_PASSWORD;
assert.ok(password, "Configure VITE_ADMIN_PASSWORD before running the login check");
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const visit = async (path) => {
    await page.goto(`${base}${path}`);
    await page.locator("#startup-loading").waitFor({ state: "detached", timeout: 120000 });
  };
  await visit("/");
  assert.equal(await page.locator(".admin-layout-trigger, .admin-layout-panel").count(), 0);
  await visit("/admin");
  const input = page.getByLabel("Password", { exact: true });
  await input.waitFor();
  await input.fill(`${password}-incorrect`);
  await page.getByRole("button", { name: "Unlock", exact: true }).click();
  await page.getByRole("alert").filter({ hasText: "Incorrect password." }).waitFor();
  assert.equal(await page.locator(".admin-layout-panel__editor").count(), 0);
  await input.fill(password);
  await page.getByRole("button", { name: "Unlock", exact: true }).click();
  await page.locator(".admin-layout-panel__editor").waitFor();
  const balance = page.locator(".admin-layout-panel__heading span").filter({ hasText: /^Coins: / });
  const startingCoins = Number((await balance.innerText()).replace("Coins: ", ""));
  await page.getByRole("button", { name: "+500 coins", exact: true }).click();
  await page.getByRole("button", { name: "+500 coins", exact: true }).click();
  assert.equal(await balance.innerText(), `Coins: ${startingCoins + 1000}`);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("pastel-plaza-daily-quests:v1")).coins), startingCoins + 1000);

  await visit("/admin/");
  await input.waitFor();
  assert.equal(await page.locator(".admin-layout-panel__editor").count(), 0);
  await input.fill(password);
  await page.getByRole("button", { name: "Unlock", exact: true }).click();
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await page.waitForURL(`${base}/`);
  await page.locator("#startup-loading").waitFor({ state: "detached", timeout: 120000 });
  assert.equal(await page.locator(".admin-layout-trigger, .admin-layout-panel").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Admin route: public visibility, rejected password, login, fresh-login requirement, and logout passed");
} finally {
  await browser.close();
}
