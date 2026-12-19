import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./personal-browser-fixture.mjs";
import { operatorText } from "../apps/web/src/i18n/operator.ts";

test("H01 invitation scope, published links, local data notices and return in six languages before sign-up and signed in", async (t) => {
  const { page, visit } = await fixture(t);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.route("**/mail-status", (route) =>
    route.fulfill({ json: { success: true, data: { available: true } } }),
  );
  const external = [];
  await page
    .context()
    .route("**/api/**", (route) => route.fulfill({ status: 401, json: {} }));
  page.context().on("request", (req) => {
    if (req.url().includes("github.com/")) external.push(req.url());
  });
  for (const lang of ["en", "de", "fr", "it", "es", "pt"]) {
    if (page.url() === "about:blank") await page.goto("/register");
    await page.evaluate(
      (code) => localStorage.setItem("mindclash.locale", code),
      lang,
    );
    for (const signedIn of [false, true]) {
      let active = page;
      if (!signedIn) {
        await visit("/register", 'form a[href="/help"]', false, lang);
        const popup = page.waitForEvent("popup");
        await page.locator('form a[href="/help"]').click();
        active = await popup;
        await active.setViewportSize({ width: 320, height: 800 });
      } else
        await visit("/help", 'article a[href="/help/privacy"]', true, lang);
      const text = operatorText[lang];
      const article = active.locator("article").first();
      await article.getByText(text.scope, { exact: true }).waitFor();
      for (const name of ["privacy", "terms", "contact"]) {
        await article.locator('a[href="/help/' + name + '"]').click();
        await article.getByText(text[name][0], { exact: true }).waitFor();
        assert.match(
          await article.locator("small").first().innerText(),
          /2026/,
        );
        assert.ok(
          await active.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          name + " " + lang,
        );
        if (name === "contact") {
          assert.equal(
            await article
              .getByText(text.issues, { exact: true })
              .getAttribute("rel"),
            "noreferrer",
          );
        }
        await article.locator('a[href="/help"]').click();
      }
      if (active !== page) await active.close();
    }
  }
  assert.deepEqual(external, []);
});
