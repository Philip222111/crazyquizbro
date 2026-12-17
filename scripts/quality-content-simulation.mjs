import { createHash } from "node:crypto";
import { variantWindow } from "../apps/server/dist/game/question-history.js";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { coreMatchRules } from "../packages/shared/dist/game.js";

const weights = { EASY: 25, MEDIUM: 40, HARD: 25, EXPERT: 10 };

function numberBy(rows, key, slot) {
  const ranks = new Map();
  for (const row of rows) {
    const next = (ranks.get(row[key]) ?? 0) + 1;
    ranks.set(row[key], next);
    row[slot] = next;
  }
}

// Deterministic single-world model of the server's unseen-fact path only.
// Stop before pool exhaustion instead of pretending to model the repeat bands.
function draw(pool, game, history, lastSeen) {
  const recent = new Set(history.slice(-variantWindow).map((f) => f.family));
  const rows = pool.map((f) => ({
    fact: f,
    topic: f.topic,
    tier: f.tier,
    bucket: f.family ?? f.id,
    recent: Number(f.family !== undefined && recent.has(f.family)),
    seen: lastSeen.get(f.family) ?? -1,
    draw: createHash("md5")
      .update("qa/" + game + "/" + f.id)
      .digest("hex"),
  }));
  const tie = (a, b) => (a.draw < b.draw ? -1 : a.draw > b.draw ? 1 : 0);
  const family = (a, b) => a.recent - b.recent || a.slot - b.slot;
  const order = (a, b) => a.seen - b.seen || tie(a, b);
  rows.sort(tie);
  numberBy(rows, "bucket", "slot");
  rows.sort((a, b) => family(a, b) || order(a, b));
  numberBy(rows, "topic", "topicSlot");
  rows.sort((a, b) => family(a, b) || a.topicSlot - b.topicSlot || order(a, b));
  numberBy(rows, "tier", "tierSlot");
  const balance = new Map();
  for (const row of rows) {
    if (balance.has(row.topic) && balance.get(row.topic) !== row.tier) {
      const rank = (r) => (r.tierSlot - 0.5) / weights[r.tier];
      // Stable ties keep the world order established above.
      rows.sort((a, b) => rank(a) - rank(b));
      break;
    }
    balance.set(row.topic, row.tier);
  }
  return rows.slice(0, coreMatchRules.questionCount).map((row) => row.fact);
}

export function simulate(facts) {
  let pool = facts.filter((f) => !f.filtered);
  const history = [];
  const seen = new Set();
  const lastSeen = new Map();
  const checkpoints = [];
  const counters = { family: 0, pattern: 0, set: 0, localizedSet: 0 };
  for (
    let game = 1;
    game <= 100 && pool.length >= coreMatchRules.questionCount;
    game++
  ) {
    const language = supportedLocales[(game - 1) % supportedLocales.length];
    const chosen = draw(pool, game, history, lastSeen);
    for (const fact of chosen) {
      if (seen.has(fact.id)) throw new Error("Repeated fact before exhaustion");
      seen.add(fact.id);
      const prior = history.slice(-variantWindow);
      // Use a fixed reference for shapes and answer groups across locale changes.
      const de = fact.versions.de;
      if (fact.family !== undefined) {
        if (prior.some((f) => f.family === fact.family)) counters.family++;
        lastSeen.set(fact.family, history.length);
      }
      if (prior.some((f) => f.versions.de.pattern === de.pattern))
        counters.pattern++;
      if (prior.some((f) => f.versions.de.set === de.set)) counters.set++;
      if (
        prior.some(
          (f) => f.versions[language].set === fact.versions[language].set,
        )
      )
        counters.localizedSet++;
      history.push(fact);
    }
    pool = pool.filter((f) => !seen.has(f.id));
    if (
      [10, 50, 100].includes(game) ||
      pool.length < coreMatchRules.questionCount
    )
      checkpoints.push({ games: game, facts: seen.size, ...counters });
  }
  return checkpoints;
}
