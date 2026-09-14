// Run against npm run dev. Point PLAYWRIGHT_MODULE at an existing Playwright install if needed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    await page.route("**/*.glb", async (route) => { await gate; await route.continue(); });
    await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173", { waitUntil: "domcontentloaded" });
    await page.locator("#startup-loading").waitFor({ state: "visible" });
    await page.locator("main[inert]").waitFor({ state: "attached" });
    assert.ok(await page.locator("#startup-progress").evaluate((el) => el.value < 100));
    release();
    await page.locator("#startup-loading").waitFor({ state: "detached", timeout: 120000 });
    assert.equal(await page.locator("main").getAttribute("inert"), null);
    assert.equal(await page.title(), "Relax Town");
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log("Startup loading: desktop and mobile passed");
} finally {
  await browser.close();
}
