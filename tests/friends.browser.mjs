import { checkAction } from "./action-style.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

// Isolated visual fixtures for the four availability states and the tab counts.
function testPlayer(username, displayName, avatar, status, level) {
  return {
    username,
    displayName,
    id: "fixture-" + username,
    details: avatar ? { avatar, status, level } : undefined,
  };
}
const social = {
  friends: [
    testPlayer("glo", "glo", "weltraum", "online", 12),
    testPlayer("cosmicbrain", "CosmicBrain", "mathematik", "busy", 18),
    testPlayer("quizfox", "QuizFox", "geografie", "offline", 9),
    testPlayer("nebula", "Nebula", "sport", "offline", 14),
  ],
  incoming: [testPlayer("luna", "Luna")],
  outgoing: [testPlayer("orion", "Orion")],
  invitations: [{ matchId: "fixture-lobby", host: "Luna" }],
  blocked: [],
};

test(
  "Friends lounge: statuses, filters, keyboard, invite and responsive locales",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const vite = await createServer({
      define: { "import.meta.env.VITE_API_URL": JSON.stringify(origin) },
      root: fileURLToPath(web),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1672, height: 941 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(10000);
    let language = "en",
      challenge;
    const user = {
      id: "fixture-account",
      username: "fixture",
      displayName: "Alex",
      role: "PLAYER",
    };
    await page.route("**/api/**", (route) => {
      const req = route.request();
      const path = new URL(req.url()).pathname.split("/").at(-1);
      const data = {
        features: { training: true, online: true },
        me: req.url().includes("/profiles/")
          ? {
              ...user,
              email: "test@example.invalid",
              emailVerified: true,
              interestTopics: [],               trainingPresets: [], visibilityChosen:true, updatedAt:"2026-01-01T00:00:00Z", complete:1,joinedAt:"2026-01-01T00:00:00Z",
              avatar: "weltraum",
              banner: "weltraum",
              accent: "violett",
              revision: 1,
              privacy: {publicProfile:false,bio:false,signature:false,interests:false,joinedAt:false},
              edit: {displayName:user.displayName,bio:"",avatar:null,banner:null,accent:"violett"},
              knowledge: { favorites: [], loadout: [], interests: [] },
              settings: { language, showInterestsOnDashboard: true },
            }
          : user,
        friends: social,
        queue: { status: "idle" },
        "question-languages": { online: ["en", "de"] },
        players: [],
      }[path];
      if (path === "lobbies") challenge = req.postDataJSON();
      return route.fulfill({
        status: data ? 200 : 404,
        headers: { "Access-Control-Allow-Origin": "*" },
        json: data
          ? { success: true, data }
          : { success: false, error: { code: "GAME_NOT_FOUND" } },
      });
    });
    const tabs = page.getByRole("tab");
    const rows = page.locator(".friend-row");
    const overflow = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        language,
      );
    for (language of ["en", "de", "fr", "it", "es", "pt"]) {
      await page.goto(origin + "/friends");
      await rows.first().waitFor();
      await page.waitForFunction(
        (l) => document.documentElement.lang === l,
        language,
      );
      await page.evaluate(() => document.fonts.ready);
      await page.locator(".environment").waitFor();
      for (const width of [1672, 390, 320]) {
        await page.setViewportSize({
          width,
          height: width === 1672 ? 941 : 844,
        });
        await overflow();
        if (
          process.env.FRIENDS_VISUAL_DIR &&
          (language === "en" || language === "de")
        ) {
          await page.screenshot({
            path:
              process.env.FRIENDS_VISUAL_DIR + "/" + language + width + ".png",
            animations: "disabled",
          });
        }
      }
      if (language !== "en") continue;
      assert.equal(await tabs.count(), 4);
      await checkAction(page.locator(".friend-heading .friend-add"), "primary");
      await checkAction(page.locator(".friend-challenge:enabled").first(), "outline");
      assert.equal(await rows.count(), 4);
      assert.equal(await page.locator(".friend-challenge:enabled").count(), 1);
      await page.setViewportSize({ width: 1280, height: 860 });
      const field = page.getByRole("searchbox");
      await field.fill("@quiz");
      assert.equal(await rows.count(), 1);
      const addFriend = page.getByRole("button", { name: "Add friend" });
      const modal = page.getByRole("dialog");
      const cancel = modal.getByRole("button", { name: "Cancel" });
      await addFriend.click();
      const lookup = modal.getByRole("searchbox");
      assert.equal(await lookup.inputValue(), "@quiz");
      await lookup.fill("@a");
      assert.ok(await modal.getByRole("button", { name: "Search" }).isDisabled());
      await cancel.click();
      await modal.waitFor({ state: "hidden" });
      assert.ok(await addFriend.evaluate((n) => n === document.activeElement));
      assert.equal(await field.inputValue(), "@quiz");
      await field.fill("");
      await tabs.first().focus();
      await page.keyboard.press("ArrowRight");
      await page.getByText("@luna").waitFor();
      await page.keyboard.press("ArrowRight");
      await page.getByRole("button", { name: "Join lobby" }).waitFor();
      await page.keyboard.press("End");
      await page.getByText("No blocked players.").waitFor();
      await page.keyboard.press("Home");
      const more = page.locator(".friend-more").first();
      await more.click();
      await page.getByRole("dialog").waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      assert.ok(await more.evaluate((n) => n === document.activeElement));
      const axe = await new AxeBuilder({ page })
        .include(".core-friends")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      );
      const invite = page.locator(".friend-challenge").first();
      await invite.click();
      await cancel.click();
      await modal.waitFor({ state: "hidden" });
      assert.equal(challenge, undefined);
      assert.ok(await invite.evaluate((n) => n === document.activeElement));
      await invite.click();
      await page.getByRole("button", { name: "Send invitation" }).click();
      await page.getByRole("dialog").getByRole("alert").waitFor();
      assert.equal(challenge.inviteUserId, "fixture-glo");
      assert.equal(challenge.capacity, 2);
      assert.equal(challenge.mode, "UNRANKED");
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      assert.ok(await invite.evaluate((n) => n === document.activeElement));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    language = "de";
    social.friends = [testPlayer("private_friend", "Alexandra".repeat(4))];
    await page.goto(origin + "/friends");
    await page.getByText("Privates Profil", { exact: false }).waitFor();
    await overflow();
    assert.equal(await page.locator(".friend-status,.friend-level").count(), 0);
    const add = page.getByRole("button", { name: "Freund hinzufügen" });
    await add.click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("searchbox").fill("Test");
    await dialog.getByRole("button", { name: "Suchen", exact: true }).click();
    await dialog.getByText(/Keine Treffer/).waitFor();
    await overflow();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.ok(await add.evaluate((n) => n === document.activeElement));
    social.friends = [];
    await page.reload();
    await page.getByText("Noch keine Freunde").waitFor();
    await page.evaluate(
      () => (document.documentElement.style.fontSize = "200%"),
    );
    await overflow();
    assert.deepEqual(errors, []);
  },
);
