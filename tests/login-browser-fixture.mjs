import assert from "node:assert/strict";
import { saveFactor, takeCode, token, factorFor } from "./factor-fixture.mjs";
import { setTimeout as delay } from "node:timers/promises";

export async function completeBrowser(
  page,
  user,
  { recovery, preserve = false } = {},
) {
  const input = page.locator('.auth-card input[name="code"]');
  await input.waitFor();
  const secretField = page.locator("[data-factor-secret]");
  const setup = await secretField.count();
  const key = user.username;
  const submit = async (code) => {
    if (code.length === 32) {
      await page
        .locator(".factor-methods")
        .getByRole("button", { pressed: false })
        .click();
      assert.equal(await input.getAttribute("maxlength"), "32");
    }
    await input.fill(code);
    await input.press("Enter");
  };
  if (!setup) {
    if (preserve) {
      const wait = factorFor(key).step * 30000 - Date.now() + 100;
      if (wait > 0) await delay(wait);
    }
    await submit(recovery ?? takeCode(key));
    return;
  }
  assert.equal(await page.locator(".setup-key svg").count(), 1);
  const secret = await secretField.innerText();
  assert.ok(/^[A-Z2-7]{32}$/.test(secret));
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  const step = Math.floor(Date.now() / 30000);
  await submit(token(secret));
  const codes = page.locator(".auth-backups code");
  await codes.first().waitFor();
  const list = await codes.allTextContents();
  assert.equal(new Set(list).size, 10);
  saveFactor(key, secret, list, step);
  assert.equal(await secretField.count(), 0);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.locator(".factor-panel button").click();
  return list;
}
