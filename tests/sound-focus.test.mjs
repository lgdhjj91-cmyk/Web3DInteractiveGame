// Run against npm run dev; PLAYWRIGHT_MODULE can point to an existing install.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:5173");
  await page.locator("#startup-loading").waitFor({ state: "detached", timeout: 120000 });
  for (const selector of [".top-right-hud__music", ".feature-dock__button[aria-label$='sound effects']"]) {
    const button = page.locator(selector);
    for (let click = 0; click < 2; click++) {
      await button.click();
      // Audio playback resolves asynchronously.
      if (selector.includes("music")) {
        await page.waitForFunction(() => {
          const audio = document.querySelector("audio");
          return document.querySelector(".top-right-hud__music").getAttribute("aria-pressed") === String(!audio.paused);
        });
      }
      const label = await button.textContent();
      assert.equal(await button.evaluate((el) => el === document.activeElement), false);
      await page.keyboard.press("Space");
      await page.keyboard.press("Space");
      assert.equal(await button.textContent(), label, "Jumping must not toggle sound");
    }
    await button.focus();
    const label = await button.textContent();
    await page.keyboard.press("Space");
    await page.waitForFunction(({ selector, label }) => document.querySelector(selector).textContent !== label, { selector, label });
    assert.equal(await button.evaluate((el) => el === document.activeElement), true, "Keyboard activation preserves focus");
  }
  console.log("Sound controls: pointer clicks release focus; Space preserves state; keyboard activation works");
} finally {
  await browser.close();
}
