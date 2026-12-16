import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { contentLocales as languages } from "../../question-content.mjs";
import { json, writePackages } from "../packages.mjs";
import { topics } from "./snapshot.mjs";

const wording = {
  clubs: [
    "During which period was this football club founded?",
    "In welchem Zeitraum wurde dieser Fussballverein gegründet?",
    "Durant quelle période ce club de football a-t-il été fondé ?",
    "In quale periodo è stato fondato questo club di calcio?",
    "¿En qué periodo se fundó este club de fútbol?",
    "Em que período foi fundado este clube de futebol?",
  ],
  companies: [
    "During which period was this company founded?",
    "In welchem Zeitraum wurde dieses Unternehmen gegründet?",
    "Durant quelle période cette entreprise a-t-elle été fondée ?",
    "In quale periodo è stata fondata questa impresa?",
    "¿En qué periodo se fundó esta empresa?",
    "Em que período foi fundada esta empresa?",
  ],
  organisations: [
    "During which period was this international organisation founded?",
    "In welchem Zeitraum wurde diese internationale Organisation gegründet?",
    "Durant quelle période cette organisation internationale a-t-elle été fondée ?",
    "In quale periodo è stata fondata questa organizzazione internazionale?",
    "¿En qué periodo se fundó esta organización internacional?",
    "Em que período foi fundada esta organização internacional?",
  ],
  medieval: [
    "During which period did this battle take place?",
    "In welchem Zeitraum fand diese Schlacht statt?",
    "Durant quelle période cette bataille a-t-elle eu lieu ?",
    "In quale periodo si svolse questa battaglia?",
    "¿En qué periodo tuvo lugar esta batalla?",
    "Em que período ocorreu esta batalha?",
  ],
  cheese: [
    "Which country is recorded as the origin of this cheese?",
    "Welches Land ist als Ursprungsland dieses Käses belegt?",
    "Quel pays est reconnu comme le pays d’origine de ce fromage ?",
    "Quale Paese è indicato come luogo d’origine di questo formaggio?",
    "¿Qué país se indica como lugar de origen de este queso?",
    "Qual é o país de origem deste queijo?",
  ],
  mammals: [
    "Which scientific genus does this mammal belong to?",
    "Zu welcher wissenschaftlichen Gattung gehört dieses Säugetier?",
    "À quel genre scientifique appartient ce mammifère ?",
    "A quale genere scientifico appartiene questo mammifero?",
    "¿A qué género científico pertenece este mamífero?",
    "A que género científico pertence este mamífero?",
  ],
  birds: [
    "Which scientific genus does this bird belong to?",
    "Zu welcher wissenschaftlichen Gattung gehört dieser Vogel?",
    "À quel genre scientifique appartient cet oiseau ?",
    "A quale genere scientifico appartiene questo uccello?",
    "¿A qué género científico pertenece esta ave?",
    "A que género científico pertence esta ave?",
  ],
  medicine: [
    "Who received the Nobel Prize in Physiology or Medicine in #?",
    "Wer erhielt # den Nobelpreis für Physiologie oder Medizin?",
    "Qui a reçu le prix Nobel de physiologie ou médecine en # ?",
    "Chi ricevette il premio Nobel per la fisiologia o la medicina nel #?",
    "¿Quién recibió el Premio Nobel de Fisiología o Medicina en #?",
    "Quem recebeu o Prémio Nobel de Fisiologia ou Medicina em #?",
  ],
};
const feedback = {
  year: [
    "Year of foundation",
    "Gründungsjahr",
    "Année de fondation",
    "Anno di fondazione",
    "Año de fundación",
    "Ano de fundação",
  ],
  battle: [
    "Year of the battle",
    "Jahr der Schlacht",
    "Année de la bataille",
    "Anno della battaglia",
    "Año de la batalla",
    "Ano da batalha",
  ],
  period: ["period", "Zeitraum", "période", "periodo", "periodo", "período"],
  cheese: [
    "Country of origin",
    "Ursprungsland",
    "Pays d’origine",
    "Paese d’origine",
    "País de origen",
    "País de origem",
  ],
  origin: [
    "The place of origin can differ from where the cheese is made today.",
    "Der Herkunftsort kann sich von heutigen Produktionsorten unterscheiden.",
    "Le lieu d’origine peut différer des lieux actuels de production.",
    "Il luogo d’origine può essere diverso dai luoghi di produzione attuali.",
    "El lugar de origen puede ser distinto de los lugares actuales de producción.",
    "O local de origem pode ser diferente dos locais de produção atuais.",
  ],
  binomial: [
    "The first word of a species’ scientific name identifies its genus.",
    "Das erste Wort des wissenschaftlichen Artnamens bezeichnet die Gattung.",
    "Le premier mot du nom scientifique de l’espèce désigne son genre.",
    "La prima parola del nome scientifico della specie indica il genere.",
    "La primera palabra del nombre científico de la especie indica el género.",
    "A primeira palavra do nome científico da espécie identifica o género.",
  ],
  winners: [
    "Laureates",
    "Ausgezeichnete",
    "Lauréats et lauréates",
    "Vincitori e vincitrici",
    "Personas galardonadas",
    "Pessoas galardoadas",
  ],
};
function uuid(key) {
  const b = createHash("sha256")
    .update("mindclash:wd:v1:" + key)
    .digest()
    .subarray(0, 16);
  b[6] = (b[6] & 15) | 128;
  b[8] = (b[8] & 63) | 128;
  return b
    .toString("hex")
    .replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5");
}
const clean = (s) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const all = (value) =>
  Object.fromEntries(languages.map((l) => [l, String(value)]));
const option = (key, labels) => ({ key: String(key), labels });
const period = (y) => String(y) + "–" + String(y + 9);
const range = (min, max) =>
  Array.from(
    { length: 1 + Math.floor((max - min) / 10) },
    (_, i) => min + 10 * i,
  );
const sorted = (items, key) =>
  [...items].sort((a, b) =>
    uuid(key + a.key).localeCompare(uuid(key + b.key), "en"),
  );
function pick(yes, choices, orderKey) {
  const options = [yes];
  for (const candidate of choices) {
    if (
      options.some(
        (o) =>
          o.key === candidate.key ||
          languages.some(
            (l) => clean(o.labels[l]) === clean(candidate.labels[l]),
          ),
      )
    )
      continue;
    options.push(candidate);
    if (options.length === 4) break;
  }
  return options.length === 4 ? sorted(options, orderKey + "/order") : null;
}
function source(f, date) {
  return {
    title: "Wikidata · " + f.subject,
    author: "Wikidata",
    url:
      "https://www.wikidata.org/w/index.php?title=" +
      f.subject +
      "&oldid=" +
      f.revision,
    accessed: date,
    description: f.statement,
    status: "TO_CHECK",
    note: "",
  };
}
function eligibleLabels(rows) {
  const seen = new Map();
  for (const f of rows)
    for (const l of languages) {
      const key = l + "|" + clean(f.labels[l]);
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }
  return rows.filter((f) =>
    languages.every((l) => seen.get(l + "|" + clean(f.labels[l])) === 1),
  );
}
export { uuid, all, clean, option, pick, sorted, eligibleLabels, source };
export function topicDrafts(data, check = {}) {
  const { key } = data,
    t = topics[key];
  if (!t || data.provider !== "Wikidata" || data.license !== "CC0-1.0")
    throw Error("Unexpected private snapshot");
  const takenYears = new Set(),
    byId = new Map(data.rows.map((f) => [f.subject, f]));
  const result = [],
    records = [];
  // Select a varied subset without modifying upstream difficulty to hit a quota.
  for (const f of eligibleLabels(data.rows)) {
    if (records.length >= 100) break;
    let choices,
      yes,
      question,
      explain,
      id = f.subject + "-" + t.prop;
    if (t.award) {
      const year = f.answer,
        proven = check.years?.[year];
      if (
        !proven ||
        !proven.some((p) => p.subject === f.subject) ||
        takenYears.has(year)
      )
        continue;
      const winners = proven.map((p) => byId.get(p.subject));
      if (winners.some((w) => w?.answer !== year)) continue;
      id = t.award + "-" + year;
      yes = option(f.subject, f.labels);
      const other = data.rows.filter(
        (o) =>
          Math.abs(o.answer - year) <= 20 &&
          o.answer !== year &&
          !winners.some((w) => w.subject === o.subject),
      );
      choices = pick(
        yes,
        sorted(
          other.map((o) => option(o.subject, o.labels)),
          id,
        ),
        id,
      );
      question = (l, i) => wording[key][i].replace("#", String(year));
      explain = (l, i) =>
        feedback.winners[i] +
        " (" +
        year +
        ") — " +
        winners.map((w) => w.labels[l]).join(", ") +
        ".";
    } else if (t.date) {
      if (languages.some((l) => /\b\d{3,4}\b/.test(f.labels[l]))) continue;
      const decade = Math.floor(f.answer / 10) * 10;
      yes = option(decade, all(period(decade)));
      const nearby = range(
        Math.max(t.medieval ? 500 : 1550, decade - 50),
        Math.min(t.medieval ? 1490 : 2010, decade + 50),
      ).map((n) => option(n, all(period(n))));
      choices = pick(yes, sorted(nearby, id), id);
      question = (l, i) => f.labels[l] + " — " + wording[key][i];
      explain = (l, i) =>
        f.labels[l] +
        ". " +
        (t.medieval ? feedback.battle : feedback.year)[i] +
        " — " +
        f.answer +
        " (" +
        feedback.period[i] +
        " " +
        period(decade) +
        ").";
    } else {
      const a = data.answers[f.answer];
      if (!a) continue;
      if (
        t.genera &&
        (f.binomial.split(" ")[0] !== a.latin ||
          languages.some((l) => clean(f.labels[l]).includes(clean(a.latin))))
      )
        continue;
      if (
        !t.genera &&
        languages.some((l) => clean(f.labels[l]).includes(clean(a.labels[l])))
      )
        continue;
      yes = option(f.answer, t.genera ? all(a.latin) : a.labels);
      choices = pick(
        yes,
        sorted(
          Object.entries(data.answers).map(([id, v]) =>
            option(id, t.genera ? all(v.latin) : v.labels),
          ),
          id,
        ),
        id,
      );
      question = (l, i) => f.labels[l] + " — " + wording[key][i];
      explain = (l, i) =>
        t.genera
          ? f.labels[l] + " — " + f.binomial + ". " + feedback.binomial[i]
          : feedback.cheese[i] +
            " — " +
            a.labels[l] +
            " (" +
            a.iso +
            "). " +
            feedback.origin[i];
    }
    if (!choices) continue;
    if (t.award) takenYears.add(f.answer);
    records.push({
      id,
      subject: f.subject,
      statement: f.statement,
      revision: f.revision,
      topic: key,
    });
    const refs = [source(f, data.accessed)];
    if (t.award)
      refs.push({
        title: "Nobel Prize Outreach",
        author: "Nobel Prize Outreach",
        url:
          "https://www.nobelprize.org/prizes/medicine/" +
          f.answer +
          "/summary/",
        accessed: check.accessed,
        description: "",
        status: "TO_CHECK",
        note: "",
      });
    for (const [i, language] of languages.entries()) {
      result.push({
        identity: {
          key: language + "." + t.world + ".wd-" + id.toLowerCase(),
          world: t.world,
          category: t.world + "-" + t.category,
          revision: 1,
        },
        draft: {
          schemaVersion: 1,
          language,
          text: question(language, i),
          explanation: explain(language, i),
          difficulty: t.award || t.date || t.genera ? "HARD" : "MEDIUM",
          timeLimit: 30,
          hints: [],
          tags: ["wikidata"],
          notes: "",
          sources: refs,
          currency: null,
          translationOf: null,
          solution: {
            format: "MULTIPLE_CHOICE",
            options: choices.map((o) => ({
              text: o.labels[language],
              correct: o.key === yes.key,
            })),
          },
          international: {
            canonicalId: uuid(id),
            answerIds: choices.map((o) =>
              uuid("answer:" + t.prop + ":" + o.key),
            ),
            languageSpecific: false,
            provenance: {
              source: "wikidata",
              reference: f.statement,
              version: String(f.revision),
              license: "CC0-1.0",
            },
          },
        },
      });
    }
  }
  return { rows: result, records };
}
export async function build(dir, target, keys = Object.keys(topics)) {
  const check = JSON.parse(
      await readFile(join(dir, "prize-check.json"), "utf8"),
    ),
    rows = [],
    records = [],
    counts = {},
    hashes = {};
  const seen = new Set();
  for (const k of keys) {
    const raw = await readFile(join(dir, k + ".json")),
      data = JSON.parse(raw);
    if (data.key !== k) throw Error("Topic mismatch");
    const batch = topicDrafts(data, check);
    const unique = batch.records
      .filter((f) => !seen.has(f.id))
      .map((f) => f.id);
    const ids = new Set(unique.map(uuid));
    rows.push(
      ...batch.rows.filter((r) => ids.has(r.draft.international.canonicalId)),
    );
    records.push(...batch.records.filter((f) => unique.includes(f.id)));
    unique.forEach((id) => seen.add(id));
    hashes[k] = createHash("sha256").update(raw).digest("hex");
    counts[k] = {
      examined: data.examined,
      eligible: data.rows.length,
      accepted: unique.length,
    };
  }
  const report = await writePackages(target, rows, "WIKIDATA");
  const body = json({
    provider: "Wikidata",
    license: "CC0-1.0",
    hashes,
    counts,
    canonicalCount: seen.size,
    questionCount: rows.length,
    similarityWarnings: report.warnings,
    records,
  });
  const path = join(dir, "manifest.json");
  try {
    await writeFile(path, body, { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST" || (await readFile(path, "utf8")) !== body)
      throw Error("Existing manifest differs");
  }
  console.log(
    JSON.stringify(
      {
        counts,
        canonical: seen.size,
        versions: rows.length,
        warnings: report.warnings,
      },
      null,
      2,
    ),
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await build(
    process.argv[2],
    process.argv[3],
    process.argv.slice(4).length ? process.argv.slice(4) : undefined,
  );
