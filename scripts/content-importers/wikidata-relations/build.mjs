import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentLocales as langs } from "../../question-content.mjs";
import { json, writePackages } from "../packages.mjs";
import {
  uuid,
  all,
  clean,
  option,
  pick,
  sorted,
  eligibleLabels,
  source,
} from "../wikidata-topics/build.mjs";
import { awards } from "./awards.mjs";
import { predicates } from "./collect.mjs";

const wording = {
  program: [
    "Which language was used to implement this software?",
    "Welche Sprache wurde zur Implementierung dieser Software verwendet?",
    "Quel langage a servi à programmer ce logiciel ?",
    "Quale linguaggio è stato usato per realizzare questo software?",
    "¿Qué lenguaje se utilizó para programar este software?",
    "Que linguagem foi usada para implementar este software?",
  ],
  parent: [
    "In the Greek tradition, who is named as this figure’s father?",
    "Wer wird in der griechischen Überlieferung als Vater dieser Gestalt genannt?",
    "Dans la tradition grecque, qui est présenté comme le père de cette figure ?",
    "Nella tradizione greca, chi viene indicato come padre di questa figura?",
    "En la tradición griega, ¿quién figura como padre de este personaje?",
    "Na tradição grega, quem é referido como pai desta figura?",
  ],
  element: [
    "What gave this chemical element its name?",
    "Worauf geht der Name dieses chemischen Elements zurück?",
    "Quelle est l’origine du nom de cet élément chimique ?",
    "Da che cosa deriva il nome di questo elemento chimico?",
    "¿Cuál es el origen del nombre de este elemento químico?",
    "Que nome deu origem à designação deste elemento químico?",
  ],
  family: [
    "Which scientific family does this species belong to?",
    "Zu welcher wissenschaftlichen Familie gehört diese Art?",
    "À quelle famille scientifique appartient cette espèce ?",
    "A quale famiglia scientifica appartiene questa specie?",
    "¿A qué familia científica pertenece esta especie?",
    "A que família científica pertence esta espécie?",
  ],
  award: [
    "Who received this award?",
    "Wer erhielt diese Auszeichnung?",
    "Qui a reçu cette distinction ?",
    "Chi ricevette questo premio?",
    "¿Quién recibió este premio?",
    "Quem recebeu este prémio?",
  ],
};
const info = {
  parent: [
    "Genealogy in the cited tradition",
    "Abstammung nach der angeführten Überlieferung",
    "Filiation dans la tradition citée",
    "Genealogia nella tradizione citata",
    "Filiación en la tradición citada",
    "Genealogia na tradição citada",
  ],
  father: ["father", "Vater", "père", "padre", "padre", "pai"],
  program: [
    "Implementation language",
    "Implementierungssprache",
    "Langage d’implémentation",
    "Linguaggio di implementazione",
    "Lenguaje de implementación",
    "Linguagem de implementação",
  ],
  code: [
    "This is a language used for the program’s code.",
    "In dieser Sprache wurde Programmcode geschrieben.",
    "Il s’agit d’un langage utilisé pour écrire le code du logiciel.",
    "È un linguaggio usato per scrivere il codice del programma.",
    "Es un lenguaje utilizado para escribir el código del programa.",
    "É uma linguagem usada para escrever o código do programa.",
  ],
  name: [
    "Origin of the name",
    "Namensherkunft",
    "Origine du nom",
    "Origine del nome",
    "Origen del nombre",
    "Origem do nome",
  ],
  hierarchy: [
    "species → genus → family",
    "Art → Gattung → Familie",
    "espèce → genre → famille",
    "specie → genere → famiglia",
    "especie → género → familia",
    "espécie → género → família",
  ],
  award: [
    "Recipients",
    "Ausgezeichnete",
    "Lauréats et lauréates",
    "Vincitori e vincitrici",
    "Personas galardonadas",
    "Pessoas galardoadas",
  ],
};
const awardNames = {
  lit: [
    "Nobel Prize in Literature",
    "Nobelpreis für Literatur",
    "Prix Nobel de littérature",
    "Premio Nobel per la letteratura",
    "Premio Nobel de Literatura",
    "Prémio Nobel da Literatura",
  ],
  phy: [
    "Nobel Prize in Physics",
    "Nobelpreis für Physik",
    "Prix Nobel de physique",
    "Premio Nobel per la fisica",
    "Premio Nobel de Física",
    "Prémio Nobel da Física",
  ],
  che: [
    "Nobel Prize in Chemistry",
    "Nobelpreis für Chemie",
    "Prix Nobel de chimie",
    "Premio Nobel per la chimica",
    "Premio Nobel de Química",
    "Prémio Nobel da Química",
  ],
  pea: [
    "Nobel Peace Prize",
    "Friedensnobelpreis",
    "Prix Nobel de la paix",
    "Premio Nobel per la pace",
    "Premio Nobel de la Paz",
    "Prémio Nobel da Paz",
  ],
  eco: [
    "Prize in Economic Sciences in Memory of Alfred Nobel",
    "Preis für Wirtschaftswissenschaften in Erinnerung an Alfred Nobel",
    "Prix de la Banque de Suède en sciences économiques en mémoire d’Alfred Nobel",
    "Premio per le scienze economiche in memoria di Alfred Nobel",
    "Premio de Ciencias Económicas en memoria de Alfred Nobel",
    "Prémio de Ciências Económicas em Memória de Alfred Nobel",
  ],
};
const awardPath = {
  lit: "literature",
  che: "chemistry",
  phy: "physics",
  pea: "peace",
  eco: "economic-sciences",
};
const sourceOf = (url, title, date) => ({
  url,
  title,
  author: "",
  accessed: date,
  description: "",
  status: "TO_CHECK",
  note: "",
});
function sharesName(subject, answer) {
  const words = (t) =>
    clean(t)
      .split(" ")
      .filter((w) => w.length >= 4);
  return words(subject).some((w) =>
    words(answer).some(
      (a) => w.slice(0, 4) === a.slice(0, 4) || a.includes(w) || w.includes(a),
    ),
  );
}
function compile({
  key,
  property,
  world,
  category,
  f,
  yes,
  choices,
  question,
  explain,
  sources,
  date,
  level,
  currency = null,
}) {
  if (!choices) return [];
  return langs.map((language, i) => ({
    identity: {
      key: language + "." + world + ".wd-" + key.toLowerCase(),
      world,
      category: world + "-" + category,
      revision: 1,
    },
    draft: {
      schemaVersion: 1,
      language,
      text: question(language, i),
      explanation: explain(language, i),
      difficulty: level,
      timeLimit: 30,
      hints: [],
      tags: ["wikidata"],
      notes: "",
      sources: [source(f, date), ...sources],
      currency,
      translationOf: null,
      solution: {
        format: "MULTIPLE_CHOICE",
        options: choices.map((o) => ({
          text: o.labels[language],
          correct: yes.key === o.key,
        })),
      },
      international: {
        canonicalId: uuid(key),
        answerIds: choices.map((o) => uuid("answer:" + property + ":" + o.key)),
        languageSpecific: false,
        provenance: {
          source: "wikidata",
          reference: f.statement,
          version: String(f.revision),
          license: "CC0-1.0",
        },
      },
    },
  }));
}
function relations(d, skip) {
  const [, prop, world, category, k] = predicates[d.key];
  if (!wording[k]) return [];
  const pool = Object.entries(d.answers).map(([id, v]) => option(id, v.labels));
  return eligibleLabels(d.rows)
    .filter((f) => !skip[f.subject])
    .flatMap((f) => {
      const key = f.subject + "-" + prop,
        yes = option(f.answer, d.answers[f.answer].labels);
      if (langs.some((l) => sharesName(f.labels[l], yes.labels[l]))) return [];
      const choices = pick(yes, sorted(pool, key), key);
      let explain;
      if (k === "parent")
        explain = (l, i) =>
          info.parent[i] +
          " — " +
          f.labels[l] +
          " (" +
          info.father[i] +
          ": " +
          yes.labels[l] +
          ").";
      else if (k === "program")
        explain = (l, i) =>
          info.program[i] + " — " + yes.labels[l] + ". " + info.code[i];
      else
        explain = (l, i) =>
          info.name[i] + " — " + yes.labels[l] + " → " + f.labels[l] + ".";
      return compile({
        key,
        property: prop,
        world,
        category,
        f,
        yes,
        choices,
        question: (l, i) => f.labels[l] + " — " + wording[k][i],
        explain,
        sources: [],
        date: d.accessed,
        level: "HARD",
      });
    });
}
function biology(d) {
  const out = [],
    counts = { birds: 0, mammals: 0 };
  for (const f of eligibleLabels(d.rows)) {
    if (counts[f.category] >= 100) continue;
    const a = d.answers[f.answer],
      g = d.verified[f.genus],
      key = f.subject + "-taxonomic-family";
    if (langs.some((l) => sharesName(f.labels[l], a.latin))) continue;
    const yes = option(f.answer, all(a.latin));
    const ids = [
      ...new Set(
        d.rows.filter((o) => o.category === f.category).map((o) => o.answer),
      ),
    ];
    const choices = pick(
      yes,
      sorted(
        ids.map((id) => option(id, all(d.answers[id].latin))),
        key,
      ),
      key,
    );
    if (!choices) continue;
    const sources = [
      sourceOf(
        "https://www.wikidata.org/w/index.php?title=" +
          f.genus +
          "&oldid=" +
          g.revision,
        "Wikidata · " + f.genus,
        d.accessed,
      ),
      sourceOf(
        "https://www.gbif.org/species/" + g.gbifKey,
        "GBIF · " + g.latin,
        d.accessed,
      ),
    ];
    out.push(
      ...compile({
        key,
        property: "taxonomic-family",
        world: "natur-tiere",
        category: f.category === "birds" ? "voegel" : "saeugetiere",
        f,
        yes,
        choices,
        sources,
        date: d.accessed,
        level: "HARD",
        question: (l, i) => f.labels[l] + " — " + wording.family[i],
        explain: (_l, i) =>
          info.hierarchy[i] +
          " — " +
          f.binomial +
          " → " +
          g.latin +
          " → " +
          a.latin +
          ".",
      }),
    );
    counts[f.category]++;
  }
  return out;
}
function events(d) {
  const out = [];
  for (const y of d.years) {
    const [f] = y.recipients,
      key = awards[y.code] + "-" + y.year,
      yes = option(f.subject, f.labels);
    const others = d.years
      .filter((e) => e.code === y.code && e.year !== y.year)
      .flatMap((e) => e.recipients)
      .filter((o) => !y.recipients.some((r) => r.subject === o.subject));
    const choices = pick(
      yes,
      sorted(
        others.map((o) => option(o.subject, o.labels)),
        key,
      ),
      key,
    );
    out.push(
      ...compile({
        key,
        property: "P166",
        world: "aktualitaet",
        category: "ereignisse-der-2020er",
        f,
        yes,
        choices,
        date: d.accessed,
        level: "MEDIUM",
        sources: [
          sourceOf(
            "https://www.nobelprize.org/prizes/" +
              awardPath[y.code] +
              "/" +
              y.year +
              "/summary/",
            "Nobel Prize Outreach",
            d.accessed,
          ),
        ],
        question: (_l, i) =>
          awardNames[y.code][i] + " " + y.year + " — " + wording.award[i],
        explain: (l, i) =>
          info.award[i] +
          " (" +
          y.year +
          ") — " +
          y.recipients.map((r) => r.labels[l]).join(", ") +
          ".",
      }),
    );
  }
  return out;
}
export async function build(dir, target) {
  const skip = JSON.parse(
    await readFile(join(dir, "review-exclusions.json"), "utf8"),
  );
  const hashes = {},
    counts = {},
    allRows = [];
  for (const k of [...Object.keys(predicates), "awards", "family-verified"]) {
    const raw = await readFile(join(dir, k + ".json"));
    hashes[k] = createHash("sha256").update(raw).digest("hex");
    const d = JSON.parse(raw);
    if (d.provider !== "Wikidata" || d.license !== "CC0-1.0" || !d.accessed)
      throw Error("Unrecognized source");
    const rows =
      k === "awards"
        ? events(d)
        : k === "family-verified"
          ? biology(d)
          : relations(d, skip);
    allRows.push(...rows);
    counts[k] = {
      examined: d.examined,
      eligible: d.rows?.length ?? d.years.length,
      accepted: rows.length / 6,
    };
  }
  const report = await writePackages(target, allRows, "WIKIDATA");
  const body = json({
    provider: "Wikidata",
    license: "CC0-1.0",
    hashes,
    counts,
    canonical: allRows.length / 6,
    versions: allRows.length,
    similarityWarnings: report.warnings,
  });
  const path = join(dir, "manifest.json");
  try {
    await writeFile(path, body, { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST" || (await readFile(path, "utf8")) !== body)
      throw Error("Existing manifest differs");
  }
  console.log(body);
}
export { sharesName, biology, events, relations, compile, sourceOf };
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await build(process.argv[2], process.argv[3]);
