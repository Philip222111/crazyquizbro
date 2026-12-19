// D04: isolated Chromium rendering probe. The SSE/HTTP transport is real.
// The room, ten player identities and document visibility are controlled.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import test from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import {
  defaultShowSettings,
  showFrameSchema,
} from "../packages/shared/dist/quizshow.js";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const count = 10;
const dwell = Math.max(
  1000,
  Math.min(60000, Number(process.env.SHOW_SAMPLE_MS) || 1200),
);
const games = Math.max(
  2,
  Math.min(10, Math.trunc(Number(process.env.SHOW_GAMES) || 2)),
);

function studio() {
  const seats = Array.from({ length: count }, (_, i) => ({
    id: randomUUID(),
    name: "Test " + i,
    avatar: "wissenschaft",
    connected: true,
    submitted: false,
    status: "ACTIVE",
    reached: 0,
    secured: 0,
    correct: 0,
    averageMs: null,
    used: [],
  }));
  const question = {
    type: "MULTIPLE_CHOICE",
    text: "Test · 2 + 2",
    categoryId: randomUUID(),
    difficulty: "EASY",
    options: ["4", "2", "3", "5"].map((text) => ({ id: randomUUID(), text })),
  };
  const streams = new Map();
  const stats = { requests: 0, reads: 0, events: 0, invalid: 0 };
  const settings = {
    ...defaultShowSettings,
    capacity: count,
    seconds: defaultShowSettings.seconds.map(() => 180),
  };
  let id,
    phase,
    version = 1,
    deadline = 0;
  const answers = new Map();
  function frame(index) {
    const shown = phase === "REVEAL";
    const over = phase === "RESULTS";
    return showFrameSchema.parse({
      schemaVersion: 1,
      id,
      phase,
      version,
      code: "0011223344",
      serverTime: Date.now(),
      own: seats[index].id,
      host: index === 0,
      paused: false,
      round: phase === "LOBBY" ? 0 : 1,
      settings,
      players: seats.map((player, i) => ({
        ...player,
        submitted: answers.has(i),
        reached: shown || over ? 1 : 0,
        correct: shown || over ? 1 : 0,
        status: over ? "BANKED" : "ACTIVE",
      })),
      question: phase === "QUESTION" || shown ? question : null,
      timer: phase === "QUESTION" ? { deadline, total: 180000 } : null,
      submitted: answers.get(index) ?? null,
      hidden: [],
      audience: null,
      failure: null,
      reveal: shown
        ? {
            correct: question.options[0].id,
            explanation: "2 + 2 = 4",
            ownCorrect: true,
          }
        : null,
    });
  }
  function publish(next) {
    phase = next;
    version++;
    if (phase === "LOBBY") {
      id = randomUUID();
      answers.clear();
    }
    if (phase === "QUESTION") deadline = Date.now() + 180000;
    if (phase === "REVEAL")
      seats.forEach((_, i) => answers.set(i, question.options[0].id));
    for (const [response, client] of streams)
      if (client.id === id) {
        response.write("data: " + JSON.stringify(frame(client.index)) + "\n\n");
        stats.events++;
      }
    return id;
  }
  const heartbeat = setInterval(() => {
    for (const [response, client] of streams)
      if (client.id === id) {
        response.write("event: heartbeat\ndata: " + version + "\n\n");
        stats.events++;
      }
  }, 750);
  function handle(req, res, next) {
    const path = req.url.split("?")[0];
    if (!path.startsWith("/api/")) return next();
    stats.requests++;
    const ok = (data) => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: true, data }));
    };
    if (path.endsWith("/play/features"))
      return ok({ training: false, online: false });
    const index = Number(
      /(?:^|;\s*)testSeat=(\d+)(?:;|$)/.exec(req.headers.cookie ?? "")?.[1],
    );
    if (!seats[index]) {
      stats.invalid++;
      res.writeHead(400);
      res.end();
      return;
    }
    if (path.endsWith("/auth/me"))
      return ok({
        id: seats[index].id,
        username: "test" + index,
        displayName: "Test",
        role: "PLAYER",
      });
    if (path.endsWith("/play/shop"))
      return ok({ balance: 0, owned: [], outfit: {} });
    if (path.endsWith("/quizshow/" + id + "/live")) {
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-store",
      });
      streams.set(res, { id, index });
      res.on("close", () => streams.delete(res));
      res.write("data: " + JSON.stringify(frame(index)) + "\n\n");
      stats.events++;
      return;
    }
    if (path.endsWith("/quizshow/" + id)) {
      if (req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
        });
        req.on("end", () => {
          const action = JSON.parse(body).action;
          if (action.kind !== "answer" || phase !== "QUESTION") {
            res.writeHead(409);
            res.end();
            return;
          }
          answers.set(index, action.option);
          ok(frame(index));
        });
        return;
      }
      stats.reads++;
      return ok(frame(index));
    }
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: { code: "SERVICE_UNAVAILABLE" } }));
  }
  return {
    stats,
    streams,
    publish,
    handle,
    get deadline() {
      return deadline;
    },
    close() {
      clearInterval(heartbeat);
      for (const res of streams.keys()) res.end();
    },
  };
}

function instrument() {
  const active = new Set();
  const requestFrame = window.requestAnimationFrame.bind(window);
  let frames = 0;
  window.requestAnimationFrame = (fn) =>
    requestFrame((time) => {
      frames++;
      fn(time);
    });
  window.appFrames = () => frames;
  window.sampleFrame = requestFrame;
  const later = window.setTimeout.bind(window);
  const repeated = window.setInterval.bind(window);
  const clear = window.clearTimeout.bind(window);
  window.setTimeout = (fn, delay, ...args) => {
    if (typeof fn !== "function") return later(fn, delay, ...args);
    const id = later(() => {
      active.delete(id);
      fn(...args);
    }, delay);
    active.add(id);
    return id;
  };
  window.setInterval = (fn, delay, ...args) => {
    const id = repeated(fn, delay, ...args);
    active.add(id);
    return id;
  };
  window.clearTimeout = window.clearInterval = (id) => {
    active.delete(id);
    clear(id);
  };
  window.visibility = (hidden) => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: hidden,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: hidden ? "hidden" : "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  };
  window.activeTimers = () => active.size;
  document.addEventListener(
    "click",
    (event) => {
      if (!event.target.closest(".show-answer")) return;
      const start = event.timeStamp;
      const received = () => {
        if (document.querySelector(".show-clock"))
          requestAnimationFrame(received);
        else window.ackMs = performance.now() - start;
      };
      requestAnimationFrame(received);
    },
    true,
  );
}

async function metrics(client) {
  const { metrics } = await client.send("Performance.getMetrics");
  return Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
}
async function processes(session) {
  const { processInfo } = await session.send("SystemInfo.getProcessInfo");
  return {
    at: performance.now(),
    used: new Map(processInfo.map(({ id, cpuTime }) => [id, cpuTime])),
  };
}
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const round = (n) => Math.round(n * 10) / 10;

test(
  "D04 ten simultaneous quizshow clients across rooms and motion preferences",
  { timeout: 135000 + games * 12 * dwell },
  async (t) => {
    const port = await freePort();
    const server = studio();
    const vite = await createServer({
      root: fileURLToPath(web),
      define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
      plugins: [
        {
          name: "isolated-studio",
          configureServer(vite) {
            vite.middlewares.use(server.handle);
          },
        },
      ],
      server: {
        host: "127.0.0.1",
        port,
        strictPort: true,
        watch: null,
        hmr: false,
      },
    });
    t.after(async () => {
      server.close();
      await vite.close();
    });
    await vite.listen();
    const browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || "chrome",
    });
    t.after(() => browser.close());
    const system = await browser.newBrowserCDPSession();
    const errors = [];
    const clients = await Promise.all(
      Array.from({ length: count }, async (_, i) => {
        const context = await browser.newContext({
          baseURL: "http://127.0.0.1:" + port,
          viewport: { width: 1024, height: 768 },
        });
        await context.addCookies([
          {
            name: "testSeat",
            value: String(i),
            url: "http://127.0.0.1:" + port,
          },
        ]);
        await context.addInitScript(instrument);
        const page = await context.newPage();
        page.on("pageerror", (e) => errors.push(e.message));
        page.setDefaultTimeout(15000);
        const session = await context.newCDPSession(page);
        await session.send("Performance.enable");
        return { page, session };
      }),
    );
    const all = (fn) => Promise.all(clients.map(fn));
    const ready = (phase) =>
      all(({ page }) =>
        page.locator('.show-layout[data-phase="' + phase + '"]').waitFor(),
      );
    const until = async (condition) => {
      for (let i = 0; i < 100 && !condition(); i++) await wait(50);
      assert.ok(condition(), "subscription or resume did not settle");
    };
    t.diagnostic(
      JSON.stringify({
        browser: browser.version(),
        dwell,
        games,
        views: count,
        visibility: "simulated",
      }),
    );
    let first = true;
    for (const motion of ["full", "reduced", "off"]) {
      for (let game = 1; game <= games; game++) {
        const id = server.publish("LOBBY");
        await all(async ({ page }) => {
          const path = "/quizshow/" + id;
          if (first) await page.goto(path);
          else
            await page.evaluate(
              ({ motion, path }) => {
                localStorage.setItem(
                  "mindclash.display",
                  JSON.stringify({ motion }),
                );
                window.ackMs = null;
                history.pushState(
                  { ...history.state, key: crypto.randomUUID() },
                  "",
                  path,
                );
                dispatchEvent(
                  new PopStateEvent("popstate", { state: history.state }),
                );
              },
              { motion, path },
            );
          await page
            .locator('.show-studio[data-motion="' + motion + '"]')
            .waitFor();
        });
        first = false;
        await ready("LOBBY");
        await until(
          () =>
            server.streams.size === count &&
            Array.from(server.streams.values()).every((item) => item.id === id),
        );
        assert.equal(
          new Set(Array.from(server.streams.values(), (item) => item.index))
            .size,
          count,
        );
        const sample = async (stage) => {
          const before = { ...server.stats };
          const initial = await processes(system);
          const start = await all(({ session }) => metrics(session));
          const samples = await all(({ page }) =>
            page.evaluate(async (ms) => {
              const start = performance.now();
              const initialFrames = window.appFrames();
              let frames = 0;
              const tick = () => {
                frames++;
                if (performance.now() - start < ms) window.sampleFrame(tick);
              };
              if (!document.hidden) window.sampleFrame(tick);
              await new Promise((resolve) => setTimeout(resolve, ms));
              return {
                timers: window.activeTimers(),
                appFrames: window.appFrames() - initialFrames,
                fps: document.hidden
                  ? null
                  : (frames * 1000) / (performance.now() - start),
                animations: document
                  .getAnimations()
                  .filter((a) => a.playState === "running").length,
              };
            }, dwell),
          );
          const end = await all(({ session }) => metrics(session));
          const final = await processes(system);
          const seconds = sum(
            Array.from(final.used, ([id, time]) =>
              initial.used.has(id) ? time - initial.used.get(id) : 0,
            ),
          );
          const cpu = end.map(
            (m, i) =>
              (100 * (m.TaskDuration - start[i].TaskDuration)) /
              (m.Timestamp - start[i].Timestamp),
          );
          const timers = samples.map((s) => s.timers);
          const row = {
            motion,
            game,
            stage,
            cpuCores:
              Math.round((100000 * seconds) / (final.at - initial.at)) / 100,
            taskPct: round(sum(cpu) / count),
            heapMiB: round(sum(end.map((v) => v.JSHeapUsedSize)) / 1048576),
            fps:
              stage === "hidden"
                ? null
                : round(sum(samples.map((s) => s.fps)) / count),
            minTimers: Math.min(...timers),
            maxTimers: Math.max(...timers),
            appFrames: sum(samples.map((s) => s.appFrames)),
            animations: sum(samples.map((s) => s.animations)),
            streams: server.streams.size,
            requests: server.stats.requests - before.requests,
            events: server.stats.events - before.events,
          };
          t.diagnostic(JSON.stringify(row));
          assert.equal(row.streams, count);
          if (stage === "hidden" || motion !== "full")
            assert.equal(row.animations, 0, "unexpected animation in " + stage);
          assert.ok(
            row.maxTimers <= (stage === "question" ? 4 : 3),
            "timer count " + row.maxTimers,
          );
          return row;
        };
        await sample("lobby");
        server.publish("QUESTION");
        await ready("QUESTION");
        await all(async ({ page }) =>
          assert.equal(await page.locator(".show-players li").count(), count),
        );
        const active = await sample("question");
        await all(({ page }) => page.evaluate(() => window.visibility(true)));
        const hidden = await sample("hidden");
        assert.ok(
          hidden.minTimers < active.minTimers,
          "question timeouts should be cancelled when hidden",
        );
        const reads = server.stats.reads;
        await all(({ page }) => page.evaluate(() => window.visibility(false)));
        await until(() => server.stats.reads >= reads + count);
        const gaps = await all(({ page }) =>
          page.evaluate(
            (deadline) =>
              Math.abs(
                parseInt(
                  document.querySelector('[role="timer"]').textContent,
                  10,
                ) - Math.ceil((deadline - Date.now()) / 1000),
              ),
            server.deadline,
          ),
        );
        assert.ok(Math.max(...gaps) <= 1, "server time after focus");
        const page = clients[0].page;
        await page.locator(".show-answer").first().click();
        await page.waitForFunction(() => Number.isFinite(window.ackMs));
        t.diagnostic(
          JSON.stringify({
            motion,
            game,
            maxClockDriftSeconds: Math.max(...gaps),
            ackMs: round(await page.evaluate(() => window.ackMs)),
          }),
        );
        server.publish("REVEAL");
        await ready("REVEAL");
        await sample("reveal");
        server.publish("RESULTS");
        await ready("RESULTS");
      }
    }
    await all(({ page }) => page.goto("about:blank"));
    await until(() => server.streams.size === 0);
    assert.equal(server.stats.invalid, 0, "unidentified test clients");
    assert.deepEqual(errors, []);
  },
);
