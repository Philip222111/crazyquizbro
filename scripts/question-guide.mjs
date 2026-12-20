export const guideManifest =
  "9ef943ca50306b61e59c9fb9065aad7d936a51437218263bab58b7fb50f12934";
export const guideMap =
  "82ecff96d64708d21c1aa88a2eb0de701050b2e0b344fcfae9306a000ab8cb01";
export const guide2Manifest =
  "b437363233a6440db87ab2761c8472fbabf43d26c3ca8472d98f6e13f21f64dc";
export const guide2Map =
  "1ad68f5f1ddb08c0350b18a71556134e23d0c393a9c4aca95ac207ca895634e7";
// QL. Scores belong to one language revision. A mechanical check is not a vote.
export const weights = {
  solvability: 20,
  accuracy: 15,
  unambiguous: 15,
  relevance: 15,
  options: 10,
  clarity: 10,
  difficultyFit: 10,
  fun: 5,
};
export const targets = {
  EASY: [75, 95],
  MEDIUM: [55, 75],
  HARD: [35, 55],
  EXPERT: [25, 35],
};
const reviewChecks = [
  "factsVerified",
  "oneCorrect",
  "noGiveaway",
  "plausibleAlternatives",
  "international",
  "fair",
  "teaches",
  "current",
];
const exact = (record, keys) =>
  record &&
  typeof record === "object" &&
  !Array.isArray(record) &&
  Object.keys(record).length === keys.length &&
  keys.every((k) => Object.hasOwn(record, k));
const fields = (keys) => Object.fromEntries(keys.map((k) => [k, null]));

export function blankGuide(version) {
  return {
    version,
    ratings: fields(Object.keys(weights)),
    checks: fields(reviewChecks),
    levelReason: "",
  };
}

export function assessGuide(form, version) {
  if (
    !exact(form, ["version", "ratings", "checks", "levelReason"]) ||
    !version ||
    form.version !== version ||
    !exact(form.ratings, Object.keys(weights)) ||
    !exact(form.checks, reviewChecks) ||
    typeof form.levelReason !== "string" ||
    Object.values(form.ratings).some(
      (v) => v !== null && (!Number.isInteger(v) || v < 0 || v > 10),
    ) ||
    Object.values(form.checks).some((v) => v !== null && typeof v !== "boolean")
  )
    throw Error("Invalid question guide review");
  const done = Object.values(form.ratings).every((n) => n !== null);
  const score = done
    ? Object.entries(weights).reduce(
        (sum, [key, w]) => sum + w * form.ratings[key],
        0,
      ) / 10
    : null;
  const failed = reviewChecks.filter((k) => form.checks[k] === false);
  let decision = "PENDING";
  if (
    form.ratings.accuracy === 0 ||
    form.ratings.unambiguous === 0 ||
    failed.includes("factsVerified") ||
    failed.includes("oneCorrect") ||
    failed.includes("current")
  )
    decision = "BLOCKED";
  else if (score !== null && score < 70) decision = "REJECT";
  else if (
    failed.length ||
    (score !== null && score < 85) ||
    form.ratings.solvability === 0
  )
    decision = "REVISE";
  else if (
    done &&
    form.levelReason.trim() &&
    Object.values(form.checks).every((v) => v === true)
  )
    decision = score >= 95 ? "EXCELLENT" : "ELIGIBLE";
  return { score, decision, failed };
}

// Only first-encounter totals. Responses, skips and timeouts are mutually
// exclusive. Never accept a player, account, free-text report or result ID.
export function calibrateQuestion(record, version, tier) {
  const keys = [
    "attempts",
    "correct",
    "wrong",
    "skips",
    "timeouts",
    "totalMs",
    "reports",
  ];
  if (
    !Object.hasOwn(targets, tier) ||
    !version ||
    !exact(record, ["version", "lowerSkill", "higherSkill"]) ||
    record.version !== version
  )
    throw Error("Invalid question revision");
  const integer = (n) => Number.isSafeInteger(n) && n >= 0;
  for (const r of [record.lowerSkill, record.higherSkill]) {
    if (
      !exact(r, keys) ||
      !Array.isArray(r.wrong) ||
      r.wrong.length !== 3 ||
      ![
        ...r.wrong,
        ...keys.filter((k) => k !== "wrong").map((k) => r[k]),
      ].every(integer) ||
      r.attempts < 1 ||
      r.reports > r.attempts ||
      r.correct + r.skips + r.timeouts + r.wrong.reduce((a, b) => a + b, 0) !==
        r.attempts
    )
      throw Error("Invalid anonymous totals");
  }
  const { lowerSkill: lo, higherSkill: hi } = record;
  const sum = (a, b) => {
    if (!integer(a + b)) throw Error("Totals overflow");
    return a + b;
  };
  const n = sum(lo.attempts, hi.attempts),
    correct = sum(lo.correct, hi.correct);
  const percent = (100 * correct) / n;
  const [min, max] = targets[tier];
  const enough = lo.attempts >= 100 && hi.attempts >= 100;
  const observed =
    percent > 95 || percent < 25
      ? null
      : percent >= min && percent <= max
        ? tier
        : Object.keys(targets).find(
            (t) => percent >= targets[t][0] && percent <= targets[t][1],
          );
  const wrong = lo.wrong.map((count, i) => sum(count, hi.wrong[i]));
  const highRate = hi.correct / hi.attempts;
  const needsReview =
    highRate <= 0.35 ||
    highRate <= lo.correct / lo.attempts ||
    wrong.includes(0) ||
    lo.reports + hi.reports > 0 ||
    observed === null;
  return {
    attempts: n,
    hitRate: correct / n,
    meanMs: sum(lo.totalMs, hi.totalMs) / n,
    wrong,
    skipRate: (lo.skips + hi.skips) / n,
    timeoutRate: (lo.timeouts + hi.timeouts) / n,
    reports: lo.reports + hi.reports,
    skillGap: highRate - lo.correct / lo.attempts,
    target: targets[tier],
    proposedTier: enough ? observed : null,
    status: !enough
      ? "INSUFFICIENT"
      : needsReview
        ? "REVIEW"
        : observed === tier
          ? "IN_RANGE"
          : "RECLASSIFY",
  };
}
