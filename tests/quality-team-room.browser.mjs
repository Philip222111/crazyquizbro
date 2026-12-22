import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

// Two synthetic team members. No login, real matches, or persistent requests.
const fixture = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { TeamRoom } from "./match/TeamRoom";
import { AuthProvider } from "./auth/AuthProvider";
import { ReportProfile } from "./profiles/ReportProfile";
import { initialLanguageReady } from "./i18n/LanguageProvider";
import "./style.css";
import "./design-system/tokens.css";
import "./design-system/components.css";
import "./match/match.css";
const participants=["A","B"].map((team,index)=>({
 id:team,name:"Test "+team,avatar:"weltraum",team,total:0,phase:index?"JOINED":"READY"
}));
const snapshot={totalRounds:10,participantCount:2,ownPhase:"JOINED",
 presentation:{participants,ownParticipantId:"B",mode:"UNRANKED",teamSize:2,
 answerMs:15000,difficulties:["MEDIUM"],categories:[],lobby:{host:false,capacity:4}}
};
initialLanguageReady.then(()=>createRoot(document.getElementById("root")).render(
 location.hash==="#report" ? h(AuthProvider,{},h(ReportProfile,{id:"other",social:true})) : h(TeamRoom,{
 account:"test",matchId:"fixture",snapshot,leave:()=>{},session:{link:"live",
 command:action=>document.body.dataset.command=action}
})));
`;

test(
  "MC-059, MC-061 team details on demand and private report dialog in six languages",
  { timeout: 90000 },
  async (t) => {
    const port = await freePort();
    const server = await createServer({
      root: fileURLToPath(web),
      server: { port, strictPort: true, host: "127.0.0.1" },
      define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
      plugins: [
        {
          name: "team-room-fixture",
          enforce: "pre",
          transform(_source, id) {
            if (id.endsWith("/src/start.ts")) return fixture;
          },
        },
      ],
    });
    t.after(() => server.close());
    await server.listen();
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(16000);
    page.on("pageerror", (e) => t.diagnostic(e.message));
    await page.addInitScript(() =>
      localStorage.setItem("mindclash.locale", location.search.slice(1)),
    );
    let sent;
    await page.route("**/api/**", (route) => {
      const req = route.request();
      const ok = (data) => route.fulfill({ json: { success: true, data } });
      if (req.url().endsWith("/auth/me"))
        return ok({
          id: "self",
          role: "PLAYER",
          username: "test",
          displayName: "Test",
        });
      if (req.url().endsWith("/other/reports/options"))
        return ok({ available: true, pending: false, canAppeal: true });
      if (req.url().endsWith("/other/reports") && req.method() === "POST") {
        sent = req.postDataJSON();
        return ok({ received: true });
      }
      return route.abort();
    });
    for (const locale of ["en", "de", "fr", "it", "es", "pt"]) {
      await page.goto("http://127.0.0.1:" + port + "/?" + locale);
      const self = page.locator(".room-seat[data-self=true][data-team=B]");
      await self.waitFor();
      assert.equal(await page.locator(".room-seat").count(), 2);
      assert.equal(await page.locator(".match-participants").count(), 0);
      assert.equal(await page.locator(".room-share").count(), 0);
      assert.match(
        await page.locator(".room-counter > span").innerText(),
        /2.*4/,
      );
      assert.equal(
        await self.locator(".room-tags [data-active=false]").count(),
        1,
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      await page.locator(".room-counter button").first().click();
      await page.locator("dialog[open] .match-participants").waitFor();
      assert.equal(await page.locator(".match-player").count(), 2);
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({ state: "detached" });
      await page.locator(".room-rules-link").click();
      assert.ok(
        await page
          .locator(".room-rules")
          .evaluate((el) => document.activeElement === el),
      );
      await page.locator(".room-actions div button").click();
      assert.equal(
        await page.locator("body").getAttribute("data-command"),
        "ready",
      );
      await page.goto(
        "http://127.0.0.1:" + port + "/report?" + locale + "#report",
      );
      await page.locator("#root > button").click();
      const form = page.locator("dialog[open] form");
      await form.locator("select").selectOption("SOCIAL_APPEAL");
      assert.ok(
        await form.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      assert.equal(
        await form.locator("textarea").getAttribute("maxlength"),
        "400",
      );
      await form.locator("textarea").fill("Test " + locale);
      await form.locator("button[type=submit]").click();
      await page.locator("#root > [role=status]").waitFor();
      assert.deepEqual(sent, {
        reason: "SOCIAL_APPEAL",
        detail: "Test " + locale,
      });
    }
    await page.goto("http://127.0.0.1:" + port + "/?en");
    await page.locator(".room-stage").waitFor();
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.equal(await page.locator(".room-rules-link").isVisible(), false);
    assert.ok(await page.locator(".room-rules").isVisible());
    const bounds = (selector) => page.locator(selector).boundingBox();
    const stage = await bounds(".room-stage");
    const rules = await bounds(".room-rules");
    const actions = await bounds(".room-actions");
    assert.ok(rules.x + rules.width <= stage.x);
    assert.ok(stage.y + stage.height <= actions.y);
    assert.ok(actions.y + actions.height <= 900);
    const counter = await bounds(".room-counter > span");
    const seats = await bounds(".room-seats");
    const roster = await bounds(".room-counter button:first-of-type");
    assert.ok(counter.y + counter.height <= seats.y);
    assert.ok(seats.y + seats.height <= roster.y);
  },
);
