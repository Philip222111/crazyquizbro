// Read one isolated private snapshot at a time. Only aggregate results are
// printed. Blind forms and ratings are separate files outside the repository.
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { worlds } from "./question-content.mjs";
import { simulate } from "./quality-content-simulation.mjs";
import { inventory } from "./quality-content-inventory.mjs";
import { profile, summarize } from "./quality-content-profile.mjs";
import { blindForm, inspectGroup, ratingForm } from "./audit-bank-review.mjs";
import {
  blankPanel,
  panelResults,
  show85Manifest,
  show85Map,
} from "./quizshow-quality.mjs";
import { guideMetrics, reviseShortlist } from "./audit-bank-shortlist.mjs";

import {
  guide2Manifest,
  guide2Map,
  guideManifest,
  guideMap,
  blankGuide,
  assessGuide,
  calibrateQuestion,
} from "./question-guide.mjs";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const snapshots = {
  show85: show85Manifest,
  guide: guideManifest,
  guide2: guide2Manifest,
  host03: "d61d1b794c66cb45b01a256f1af561158990767d799264c1e6347466bee7e1d0",
  original: "66b42cb02104711febf805fef791edc827976680fd73b91fcf81f16b8e80eafd",
  q3: "85fd8a78f8698fb3a6b95f8823f478a6fc1f63c0997691c44996e0e2923377a8",
  aud19: "ac3a730cca101e07d6d5f978df559a7f2508760d41d8321eba982d1fd121c85a",
  aud19plus: "78d069f6f9349fed5db0bcf7e131d6e5e89d80043a4457591046129776f7f7cd",
};
function save(file, value) {
  writeFileSync(file, JSON.stringify(value) + "\n", {
    flag: "wx",
    mode: 0o600,
  });
}
function forms(folder, action, world, questions, groups, today, stats, goals) {
  const ratingsFile = join(folder, "ratings", world + ".json");
  const read = (file) => JSON.parse(readFileSync(file, "utf8"));
  if (action === "prepare") {
    save(
      ratingsFile,
      groups.map((rows) => {
        const form = ratingForm(rows);
        if (stats.guide) {
          for (const l of supportedLocales) {
            const entry = form.languages[l];
            entry.guide = blankGuide(entry.version);
            entry.observed = null;
          }
        }
        return form;
      }),
    );
    save(
      join(folder, "priorities", world + ".json"),
      reviseShortlist(questions, today),
    );
    for (const l of supportedLocales)
      save(
        join(folder, "blind", l, world + ".json"),
        questions.filter((q) => q.draft.language === l).map(blindForm),
      );
    return;
  }
  const ratings = read(ratingsFile);
  const answers = supportedLocales.map((l) =>
    read(join(folder, "blind", l, world + ".json")),
  );
  if (
    ratings.length !== groups.length ||
    !answers.every((a) => a.length === groups.length)
  )
    throw new Error("Unexpected form count");
  const byVersion = answers.map(
    (sheet) => new Map(sheet.map((s) => [s.version, s])),
  );
  const byGroup = new Map(ratings.map((form) => [form.groupVersion, form]));
  for (const rows of groups) {
    const expected = ratingForm(rows);
    const form = byGroup.get(expected.groupVersion);
    const sheets = supportedLocales.map((l, i) =>
      byVersion[i].get(expected.languages[l].version),
    );
    const { complete, ready } = inspectGroup(rows, sheets, form, today);
    stats.completeVersions += complete;
    let eligible = ready;
    if (stats.guide) {
      for (const l of supportedLocales) {
        const current = form?.languages?.[l];
        const version = expected.languages[l].version;
        const evaluation = assessGuide(current?.guide, version);
        const key = evaluation.decision;
        stats.guide[key] = (stats.guide[key] ?? 0) + 1;
        if (!["ELIGIBLE", "EXCELLENT"].includes(key)) eligible = false;
        if (current.observed !== null) {
          const { status } = calibrateQuestion(
            current.observed,
            version,
            rows[0].draft.difficulty,
          );
          stats.observed[status] = (stats.observed[status] ?? 0) + 1;
          if (status === "REVIEW" || status === "RECLASSIFY") eligible = false;
        }
      }
    }
    if (eligible) {
      const goal = form.learningGoal.trim().toLowerCase();
      goals.set(goal, (goals.get(goal) ?? 0) + 1);
      stats.fullyScored++;
    }
  }
}

export function auditBank(root, snapshot, today, action = "summary", folder) {
  if (
    !Object.hasOwn(snapshots, snapshot) ||
    !["summary", "prepare", "check"].includes(action)
  )
    throw new Error("Unknown snapshot or action");
  const bytes = readFileSync(join(root, "manifest.json"));
  if (hash(bytes) !== snapshots[snapshot]) throw new Error("Manifest mismatch");
  const { packages } = JSON.parse(bytes);
  const guide = snapshot === "guide" || snapshot === "guide2";
  const preview = guide || snapshot === "show85";
  const methods = new Map();
  if (preview) {
    const mapping = readFileSync(join(root, "review-map.json"));
    if (
      hash(mapping) !==
      (snapshot === "guide2" ? guide2Map : guide ? guideMap : show85Map)
    )
      throw new Error("Review map mismatch");
    for (const entry of JSON.parse(mapping)) {
      if (
        entry.status !== "PENDING" ||
        !entry.family ||
        methods.has(entry.canonicalId) ||
        entry.langsChanged.length !== supportedLocales.length
      )
        throw new Error("Invalid revision");
      methods.set(entry.canonicalId, entry);
    }
  }
  if (action === "prepare") {
    folder = mkdtempSync(join(tmpdir(), "mc-aud19-"));
    if (preview)
      save(join(folder, "panel.json"), blankPanel(snapshots[snapshot]));
    mkdirSync(join(folder, "ratings"));
    mkdirSync(join(folder, "priorities"));
    for (const language of supportedLocales)
      mkdirSync(join(folder, "blind", language), { recursive: true });
  }
  const checks = { completeVersions: 0, fullyScored: 0 };
  if (guide) {
    checks.guide = {};
    checks.observed = {};
  }
  const metrics = guide && action === "summary" ? guideMetrics() : null;
  const goals = new Map(),
    seen = new Set();
  const result = {
    snapshot,
    sha256: hash(bytes),
    status: "PENDING",
    date: today,
    topics: {},
    worlds: {},
    totals: {
      facts: 0,
      versions: 0,
      duels: 0,
      sprints: 0,
      showsWithSwaps: 0,
      unknownDates: 0,
    },
  };
  for (const pack of packages) {
    if (
      !/^worlds\/[a-z0-9-]+\.json$/.test(pack.file) ||
      pack.review !== "PENDING"
    )
      throw new Error("Invalid pending package");
    const data = readFileSync(join(root, pack.file));
    if (hash(data) !== pack.sha256) throw new Error("Package mismatch");
    const { questions, world } = JSON.parse(data);
    if (
      !worlds.has(world) ||
      result.worlds[world] ||
      pack.file !== "worlds/" + world + ".json"
    )
      throw new Error("Invalid world");
    const facts = profile(questions, today);
    for (const fact of facts) {
      if (seen.has(fact.id) || !worlds.get(world).includes(fact.topic))
        throw new Error("Duplicate or misplaced group");
      seen.add(fact.id);
      if (preview) {
        const method = methods.get(fact.id);
        if (
          method?.world !== world ||
          method.topic !== fact.topic ||
          method.tier !== fact.tier
        )
          throw new Error("Review map inconsistent");
        // Only the private preview simulation uses these family labels.
        fact.family = method.topic + "/" + method.family;
      }
    }
    const groups = Object.values(
      Object.groupBy(questions, (row) => row.draft.international.canonicalId),
    );
    metrics?.add(questions);
    const eligible = facts.filter((f) => !f.filtered);
    result.worlds[world] = {
      tierCounts: inventory(eligible).tiers,
      ...(action === "summary" ? { simulation: simulate(facts) } : {}),
      facts: facts.length,
      eligibleBeforeReview: eligible.length,
      declaredFamilies: new Set(
        facts.flatMap((f) => (f.family === undefined ? [] : [f.family])),
      ).size,
      factsWithoutFamily: facts.filter((f) => f.family === undefined).length,
      review: summarize(facts),
    };
    result.totals.facts += facts.length;
    result.totals.versions += questions.length;
    result.totals.unknownDates += facts
      .flatMap((f) => Object.values(f.versions))
      .filter((v) => v.sourceDateMissing).length;
    for (const topic of worlds.get(world)) {
      const pool = inventory(facts.filter((f) => f.topic === topic));
      const { timed, quizshowWithSwaps } = pool.ifReviewedAndPublished;
      const available = pool.pending - pool.filtered;
      result.topics[topic] = {
        pending: pool.pending,
        available,
        tiers: pool.tiers,
        trainingCounts: [5, 10, 20].filter((n) => n <= available),
        trainingByDifficulty: pool.ifReviewedAndPublished.training,
        duelGroups: Object.values(timed.duel).filter((v) => v.available).length,
        quizshowWithSwaps,
        sprint: Object.fromEntries(
          Object.entries(timed.sprint).map(([lang, v]) => [lang, v.tiers]),
        ),
      };
      result.totals.duels += result.topics[topic].duelGroups;
      result.totals.sprints += Object.values(timed.sprint).filter((v) =>
        v.levels.includes("all"),
      ).length;
      result.totals.showsWithSwaps += Number(quizshowWithSwaps);
    }
    if (action !== "summary")
      forms(folder, action, world, questions, groups, today, checks, goals);
  }
  if (Object.keys(result.worlds).length !== worlds.size)
    throw new Error("Missing world");
  if (preview && methods.size !== seen.size)
    throw new Error("Incomplete review map");
  if (action === "check") {
    if (preview)
      result.panel = panelResults(
        JSON.parse(readFileSync(join(folder, "panel.json"), "utf8")),
        snapshots[snapshot],
      );
    result.individualReview = {
      ...checks,
      distinctLearningGoals: goals.size,
      unresolvedRepeatedGoals: [...goals.values()].filter((n) => n > 1).length,
    };
  }
  if (metrics) result.guideMetrics = metrics.report();
  if (action === "prepare") result.reviewFolder = folder;
  return result;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [snapshot, action] = process.argv.slice(2);
    const report = auditBank(
      process.env.AUDIT_BANK_ROOT,
      snapshot,
      new Date().toISOString().slice(0, 10),
      action,
      process.env.AUDIT_REVIEW_ROOT,
    );
    console.log(JSON.stringify(report));
    if (
      action === "check" &&
      (report.individualReview.fullyScored !== report.totals.facts ||
        report.individualReview.unresolvedRepeatedGoals ||
        report.panel?.met === false)
    )
      process.exitCode = 1;
  } catch {
    console.error(
      "Audit blocked. Check private snapshot, manifest and form completeness.",
    );
    process.exitCode = 1;
  }
}
