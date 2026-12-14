import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  normalizeQuestionText,
  questionContentDraftSchema,
} from "../../../packages/shared/dist/questions.js";
import {
  contentLocales,
  inspectContent,
  worlds,
} from "../../question-content.mjs";
import { writePackages } from "../packages.mjs";
import { endpoint } from "./qlever-snapshot.mjs";
import { statementQuery, wdqs } from "./statement-snapshot.mjs";
import { families } from "./world-families.mjs";
import { explanations, prompts } from "./world-wording.mjs";

const normalize = (value) =>
  normalizeQuestionText(value, { ignorePunctuation: true });
const normalizedClaim = (value) =>
  value.toLowerCase().replace(/^([q][0-9]+)-/, "$1$");
const hash = (value) => createHash("sha256").update(value).digest();
const index = (seed, length) => hash(seed).readUInt32BE() % length;
const keyFor = (language, text) => `${language}:${normalize(text)}`;
const render = (pattern, subject, answer) =>
  pattern.replace(/[@#]/g, (slot) => (slot === "@" ? subject : answer));

function uuid(key) {
  const bytes = hash("mindclash:wd:v1:" + key).subarray(0, 16);
  bytes[6] = (bytes[6] & 15) | 128;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function later(year, day) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCFullYear(date.getUTCFullYear() + year);
  return date.toISOString().slice(0, 10);
}

function chooseOptions(fact, pool, family) {
  const answer = { key: String(fact.answer), labels: fact.answerLabels };
  const options = [answer];
  const label = (option, locale) => option.labels?.[locale] ?? option.key;
  const seed = fact.subject + ":" + fact.property;
  if (family.value === "year") {
    for (const [position, distance] of [2, 5, 12, 3, 7, 1, 4].entries()) {
      const sign = index(`${seed}:${position}`, 2) ? 1 : -1;
      const year = fact.answer + sign * distance;
      const alternative =
        year >= family.bounds[0] && year <= family.bounds[1]
          ? year
          : fact.answer - sign * distance;
      if (
        alternative >= family.bounds[0] &&
        alternative <= family.bounds[1] &&
        !options.some(({ key }) => key === String(alternative))
      )
        options.push({ key: String(alternative) });
      if (options.length === 4) break;
    }
  } else if (pool.length) {
    const offset = index(seed, pool.length);
    for (let step = 0; step < pool.length && options.length < 4; step++) {
      const candidate = pool[(offset + step) % pool.length];
      if (
        candidate.key === answer.key ||
        options.some((other) =>
          contentLocales.some(
            (locale) =>
              normalize(label(candidate, locale)) ===
              normalize(label(other, locale)),
          ),
        )
      )
        continue;
      if (
        family.wording === "formula" &&
        Math.abs(candidate.key.length - answer.key.length) > 4
      )
        continue;
      options.push(candidate);
    }
  }
  if (options.length !== 4) return [];
  const at = index(seed + ":order", options.length);
  return [...options.slice(at), ...options.slice(0, at)];
}

export function localizedDrafts(fact, pool, family, day) {
  const stableId = `${fact.subject}-${fact.property}`;
  const options = chooseOptions(fact, pool, family);
  const expected = String(fact.answer);
  if (!options.length) return [];
  const rows = [];
  for (const [position, language] of contentLocales.entries()) {
    const subject = fact.labels[language];
    const answer = fact.answerLabels?.[language] ?? expected;
    if (!subject || !answer) return [];
    const text = render(prompts[family.wording][position], subject, answer);
    const namedAnswer = normalize(answer);
    if (
      !namedAnswer ||
      (namedAnswer.length >= 3 &&
        ` ${normalize(text)} `.includes(` ${namedAnswer} `))
    )
      return [];
    const draft = {
      schemaVersion: 1,
      language,
      difficulty: fact.links >= 50 ? "MEDIUM" : "HARD",
      text,
      explanation: render(explanations[position], subject, answer),
      timeLimit: 30,
      hints: [],
      tags: [],
      notes: "",
      sources: [
        {
          title: `Wikidata · ${fact.subject}`,
          author: "Wikidata",
          url: `https://www.wikidata.org/w/index.php?title=${fact.subject}&oldid=${fact.revision}`,
          accessed: day,
          description: `${fact.property} · ${fact.statement}`,
          status: "TO_CHECK",
          note: "",
        },
      ],
      currency: [
        "country",
        "citizenship",
        "ground",
        "headquarters",
        "collection",
        "industry",
        "currencyCode",
      ].includes(family.wording)
        ? { nextReview: later(1, day), validUntil: later(1, day) }
        : null,
      translationOf: null,
      solution: {
        format: "MULTIPLE_CHOICE",
        options: options.map((option) => ({
          text: option.labels?.[language] ?? option.key,
          correct: option.key === expected,
        })),
      },
      international: {
        canonicalId: uuid(stableId),
        answerIds: options.map((option) =>
          uuid(`answer:${fact.property}:${option.key}`),
        ),
        languageSpecific: false,
        provenance: {
          source: "wikidata",
          version: String(fact.revision),
          reference: fact.statement,
          license: "CC0-1.0",
        },
      },
    };
    const validated = questionContentDraftSchema.safeParse(draft);
    if (!validated.success) return [];
    rows.push({
      identity: {
        key: `${language}.${family.world}.wd-${stableId.toLowerCase()}`,
        revision: 1,
        world: family.world,
        category: `${family.world}-${family.category}`,
      },
      draft: validated.data,
    });
  }
  return rows;
}

export function singleAnswerSubjects(rows) {
  const seen = new Map();
  for (const { subject, answer } of rows) {
    if (!seen.has(subject)) seen.set(subject, answer);
    else if (seen.get(subject) !== answer) seen.set(subject, null);
  }
  return new Set(
    [...seen].filter(([, answer]) => answer != null).map(([id]) => id),
  );
}

export async function selectWorldAdditions(
  snapshots,
  previous,
  goal = 1000,
  excluded = new Set(),
) {
  const oldIds = new Set(),
    claims = new Set(),
    text = new Set();
  const counts = new Map([...worlds.keys()].map((world) => [world, 0]));
  const prior = await inspectContent(previous);
  if (prior.issues.some(({ level }) => level === "error"))
    throw Error("Ungültiger Vorgängerbestand.");
  for (const { draft, identity } of prior.rows) {
    const meta = draft.international;
    if (!meta) continue;
    if (!oldIds.has(meta.canonicalId) && !excluded.has(meta.canonicalId))
      counts.set(identity.world, counts.get(identity.world) + 1);
    oldIds.add(meta.canonicalId);
    claims.add(normalizedClaim(meta.provenance.reference));
    text.add(keyFor(draft.language, draft.text));
  }

  const groups = new Map([...worlds.keys()].map((world) => [world, []]));
  const sources = [];
  for (const directory of [snapshots].flat())
    for (const file of (await readdir(directory)).sort())
      sources.push({ file, directory });
  for (const { file, directory } of sources) {
    const familyKey = file.replace(/\.json$/, "");
    const family = families[familyKey];
    if (!family || !file.endsWith(".json")) continue;
    const {
      endpoint: source,
      fetched,
      rows,
      query,
      family: storedFamily,
    } = JSON.parse(await readFile(join(directory, file), "utf8"));
    if (
      (source !== endpoint &&
        (source !== wdqs || query !== statementQuery(family))) ||
      storedFamily !== familyKey ||
      !Array.isArray(rows)
    )
      throw Error(`Ungültige Quelldatei ${file}`);
    if (
      !worlds.get(family.world).includes(`${family.world}-${family.category}`)
    )
      throw Error(`Ungültige Kategorie für ${familyKey}`);
    if (
      (family.extra &&
        !query.includes(family.extra.replace(/\?s\b/g, "?subject"))) ||
      (family.classProperty &&
        !query.includes(
          `?subject wdt:${family.classProperty} wd:${family.type}.`,
        ))
    )
      continue;
    // A snapshot can still contain multiple best-rank values per subject.
    // Reject all such answers before drawing options or choosing a canonical ID.
    const single = singleAnswerSubjects(rows);
    const labelOwners = new Map();
    const ambiguous = new Set();
    for (const fact of rows) {
      for (const locale of contentLocales) {
        const key = keyFor(locale, fact.labels[locale]);
        const owner = labelOwners.get(key);
        if (owner && owner !== fact.subject) ambiguous.add(key);
        else labelOwners.set(key, fact.subject);
      }
    }
    const eligible = rows.filter(
      (row) =>
        single.has(row.subject) &&
        row.property === family.property &&
        !contentLocales.some((locale) =>
          ambiguous.has(keyFor(locale, row.labels[locale])),
        ),
    );
    const pool = [
      ...new Map(
        eligible.map((fact) => [
          String(fact.answer),
          { key: String(fact.answer), labels: fact.answerLabels },
        ]),
      ).values(),
    ];
    groups.get(family.world).push({
      family,
      day: fetched.slice(0, 10),
      facts: eligible,
      pool,
      cursor: 0,
    });
  }

  const additions = [];
  for (const [world, candidates] of groups) {
    let total = counts.get(world);
    const initial = total;
    while (
      total < goal &&
      candidates.some(({ facts, cursor }) => cursor < facts.length)
    ) {
      for (const group of candidates) {
        while (group.cursor < group.facts.length && total < goal) {
          const fact = group.facts[group.cursor++];
          const canonical = uuid(`${fact.subject}-${fact.property}`);
          const claim = normalizedClaim(fact.statement);
          if (oldIds.has(canonical) || claims.has(claim)) continue;
          const rows = localizedDrafts(
            fact,
            group.pool,
            group.family,
            group.day,
          );
          if (
            !rows.length ||
            rows.some(({ draft }) =>
              text.has(keyFor(draft.language, draft.text)),
            )
          )
            continue;
          oldIds.add(canonical);
          claims.add(claim);
          for (const { draft } of rows)
            text.add(keyFor(draft.language, draft.text));
          additions.push(...rows);
          total++;
          break;
        }
      }
    }
    console.log(world, initial, total - initial, total);
  }
  return additions;
}

export async function buildQleverWorlds(
  snapshots,
  previous,
  target,
  goal = 1000,
) {
  const additions = await selectWorldAdditions(snapshots, previous, goal);
  if (!additions.length) throw Error("Keine zusätzlich belegten Fragen.");
  const result = await writePackages(target, additions, "WIKIDATA");
  console.log(
    JSON.stringify({
      added: result.manifest.canonicalCount,
      variants: result.manifest.questionCount,
      warnings: result.warnings,
    }),
  );
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const [snapshots, existing, destination] = process.argv.slice(2);
  if (!snapshots || !existing || !destination)
    throw Error(
      "Snapshots, bestehenden Weltkatalog und privates Zielpaket angeben.",
    );
  await buildQleverWorlds(snapshots, existing, destination);
}
