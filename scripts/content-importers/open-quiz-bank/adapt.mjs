import { createHash } from "node:crypto";
import { contentLocales } from "../../question-content.mjs";
import { repo, revision } from "./source.mjs";

export const difficultyMap = ["EASY", "EASY", "MEDIUM", "HARD", "EXPERT"];
const local = (texts, locale) => texts[contentLocales.indexOf(locale)];
function id(key) {
  const bytes = createHash("sha256")
    .update("mindclash/question-source/v1\0" + key)
    .digest()
    .subarray(0, 16);
  bytes[6] = (bytes[6] & 15) | 128;
  bytes[8] = (bytes[8] & 63) | 128;
  return bytes
    .toString("hex")
    .replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5");
}
const mathIntro = [
  "Evaluate the following expression",
  "Berechne den Wert des Ausdrucks",
  "Calcule la valeur de cette expression",
  "Calcola il valore dell’espressione",
  "Calcula el valor de esta expresión",
  "Calcula o valor desta expressão",
];
const romans = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
export function mathFact(prompt) {
  let m;
  let expression, proof, answer, key;
  if (
    (m = /^(?:What is|Was ist) (\d+) (?:×|times) (\d+)\?$/.exec(prompt)) ||
    (m = /^(?:What is|Was ist) (\d+)²\?$/.exec(prompt))
  ) {
    const [a, b] = [Number(m[1]), Number(m[2] ?? m[1])].sort((x, y) => x - y);
    if (![a, b].every((n) => Number.isSafeInteger(n) && n > 1 && n <= 100))
      return;
    const split = b >= 10 ? 10 : Math.ceil(b / 2);
    answer = a * b;
    expression = a + " × " + b;
    proof =
      expression +
      " = " +
      a +
      " × (" +
      split +
      " + " +
      (b - split) +
      ") = " +
      a * split +
      " + " +
      a * (b - split) +
      " = " +
      answer +
      ".";
    key = "product-" + a + "-" + b;
  } else if ((m = /^What is (\d+)% of (\d+)\?$/.exec(prompt))) {
    const [p, n] = m.slice(1).map(Number);
    answer = (p * n) / 100;
    if (!Number.isSafeInteger(answer)) return;
    key = "percent-" + p + "-" + n;
    const q = [
      p + "% of " + n,
      p + " Prozent von " + n,
      p + " % de " + n,
      p + "% di " + n,
      p + " % de " + n,
      p + "% de " + n,
    ];
    proof =
      "(" + p + " × " + n + ") ÷ 100 = " + p * n + " ÷ 100 = " + answer + ".";
    return {
      key,
      answer: String(answer),
      question: (l) => local(mathIntro, l) + " — " + local(q, l) + "?",
      explain: () => proof,
    };
  } else if (
    (m =
      /^(?:Which number does the Roman numeral (\w+) represent|Welche Zahl steht hinter der römischen Zahl (\w+))\?$/.exec(
        prompt,
      ))
  ) {
    const numeral = m[1] ?? m[2];
    if (
      !/^(?=.)M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(
        numeral,
      )
    )
      return;
    const parts = Array.from(
      numeral,
      (c, i) => romans[c] * (romans[c] < romans[numeral[i + 1]] ? -1 : 1),
    );
    answer = parts.reduce((a, b) => a + b, 0);
    key = "roman-" + answer;
    const legend = [...new Set(numeral)]
      .map((c) => c + " = " + romans[c])
      .join(", ");
    proof =
      legend +
      ". " +
      numeral +
      " = " +
      parts.map((v) => (v < 0 ? "(−" + -v + ")" : v)).join(" + ") +
      " = " +
      answer +
      ".";
    const q = [
      "What is the value of the Roman numeral",
      "Welchen Wert hat die römische Zahl",
      "Quelle est la valeur du nombre romain",
      "Qual è il valore del numero romano",
      "¿Qué valor tiene el número romano",
      "Qual é o valor do número romano",
    ];
    return {
      key,
      answer: String(answer),
      question: (l) => local(q, l) + " " + numeral + "?",
      explain: () => proof,
    };
  } else return;
  return {
    key,
    answer: String(answer),
    question: (l) => local(mathIntro, l) + " — " + expression + "?",
    explain: () => proof,
  };
}

const chemicalQ = [
  "Which element has the chemical symbol",
  "Welches Element hat das chemische Symbol",
  "Quel élément a pour symbole chimique",
  "Quale elemento ha il simbolo chimico",
  "¿Qué elemento tiene el símbolo químico",
  "Qual elemento tem o símbolo químico",
];
const elementZ = [
  "atomic number",
  "Ordnungszahl",
  "numéro atomique",
  "numero atomico",
  "número atómico",
  "número atómico",
];
const elementProof = [
  "The atomic number equals the number of protons in an atom’s nucleus.",
  "Die Ordnungszahl gibt die Anzahl der Protonen im Atomkern an.",
  "Le numéro atomique indique le nombre de protons dans le noyau.",
  "Il numero atomico indica il numero di protoni nel nucleo.",
  "El número atómico indica el número de protones del núcleo.",
  "O número atómico indica o número de protões no núcleo.",
];
const planetQ = [
  "Counting outwards from the Sun, which planet occupies position",
  "Welcher Planet steht von der Sonne aus gezählt an Position",
  "En partant du Soleil, quelle planète occupe la position",
  "Partendo dal Sole, quale pianeta occupa la posizione",
  "¿Qué planeta ocupa, contando desde el Sol, la posición",
  "A contar do Sol, qual planeta ocupa a posição",
];
const planetProof = [
  "Order of the planetary orbits from the Sun",
  "Reihenfolge der Planetenbahnen von der Sonne aus",
  "Ordre des orbites planétaires depuis le Soleil",
  "Ordine delle orbite planetarie a partire dal Sole",
  "Orden de las órbitas planetarias desde el Sol",
  "Ordem das órbitas planetárias a partir do Sol",
];

const capitQ = [
  "Which city is the national capital?",
  "Welche Stadt ist die Hauptstadt?",
  "Quelle ville est la capitale du pays ?",
  "Quale città è la capitale del Paese?",
  "¿Qué ciudad es la capital del país?",
  "Que cidade é a capital do país?",
];
const countryCode = [
  "country code",
  "Ländercode",
  "code pays",
  "codice del Paese",
  "código de país",
  "código do país",
];
const capitalLabels = [
  "national capital",
  "Hauptstadt",
  "capitale",
  "capitale",
  "capital",
  "capital",
];
const localeNames = new Map(
  contentLocales.map((l) => [
    l,
    new Intl.DisplayNames([l], { type: "region", fallback: "none" }),
  ]),
);
const normalize = (t) =>
  t?.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
function capitalFact(record, caps) {
  const m = /^What is the capital of ([^?]+)\?$/.exec(record.prompt);
  if (!m || !caps?.records) return;
  const country = caps.records.find(
    (r) => normalize(localeNames.get("en").of(r.iso)) === normalize(m[1]),
  );
  if (!country || normalize(record.answer) !== normalize(country.labels.en))
    return;
  const key = "national-capital-" + country.iso.toLowerCase();
  const peers = caps.records
    .filter((r) => r.city !== country.city)
    .sort((a, b) => {
      const score = (r) =>
        Number(
          !record.distractors.some(
            (t) => normalize(t) === normalize(r.labels.en),
          ),
        );
      return (
        score(a) - score(b) ||
        id(key + a.iso).localeCompare(id(key + b.iso), "en")
      );
    });
  const picks = [country];
  for (const peer of peers) {
    if (
      picks.some((p) =>
        contentLocales.some(
          (l) => normalize(p.labels[l]) === normalize(peer.labels[l]),
        ),
      )
    )
      continue;
    picks.push(peer);
    if (picks.length === 4) break;
  }
  if (picks.length !== 4) return;
  const year = Number(caps.date.slice(0, 4));
  return {
    key,
    world: "geografie",
    subcategory: "geografie-staedte",
    currency: {
      nextReview: year + 1 + "-06-01",
      validUntil: year + 1 + "-12-31",
    },
    question: (l) =>
      localeNames.get(l).of(country.iso) +
      " (" +
      year +
      ") — " +
      local(capitQ, l),
    explain: (l) =>
      localeNames.get(l).of(country.iso) +
      " (" +
      local(countryCode, l) +
      " " +
      country.iso +
      "), " +
      local(capitalLabels, l) +
      " — " +
      country.labels[l] +
      ".",
    reference: {
      url:
        "https://www.wikidata.org/w/index.php?oldid=" + country.countryRevision,
      title: "Wikidata · " + country.country + " / P36 / " + country.city,
      author: "Wikidata",
    },
    options: picks.map((r) => ({ key: r.city, text: (l) => r.labels[l] })),
  };
}
function itemFact(record, category, glossary) {
  if (category === "geography") return capitalFact(record, glossary.capitals);
  let m,
    entries,
    correct,
    question,
    explain,
    key,
    world,
    subcategory,
    reference;
  if (
    category === "science" &&
    (m = /^Which chemical element has the symbol ["“]([A-Z][a-z]?)["”]\?$/.exec(
      record.prompt,
    ))
  ) {
    entries = glossary.elements;
    correct = entries.find((e) => e.symbol === m[1]);
    if (!correct) return;
    key = "element-symbol-" + m[1].toLowerCase();
    world = "wissenschaft";
    subcategory = world + "-chemie";
    question = (l) => local(chemicalQ, l) + " " + correct.symbol + "?";
    explain = (l) =>
      correct.symbol +
      " — " +
      local(correct.labels, l) +
      " (" +
      local(elementZ, l) +
      " " +
      correct.number +
      "). " +
      local(elementProof, l);
    reference = {
      url: "https://iupac.org/what-we-do/periodic-table-of-elements/",
      title: "Periodic Table of Elements",
      author: "IUPAC",
    };
  } else if (
    category === "space" &&
    (m = /^Which planet is the ([1-8])(?:st|nd|rd|th) from the Sun\?$/.exec(
      record.prompt,
    ))
  ) {
    entries = glossary.planets;
    correct = entries.find((e) => e.number === Number(m[1]));
    if (!correct) return;
    key = "planet-rank-" + m[1];
    world = "weltraum";
    subcategory = world + "-planeten";
    question = (l) => local(planetQ, l) + " " + m[1] + "?";
    explain = (l) =>
      local(planetProof, l) +
      " (1–8) — " +
      entries.map((e) => local(e.labels, l)).join(" → ") +
      ".";
    reference = {
      url: "https://science.nasa.gov/solar-system/planets/",
      title: "About the Planets",
      author: "NASA",
    };
  } else return;
  if (record.answer !== correct.labels[0]) return;
  const alternatives = entries.filter(
    (e) => e !== correct && record.distractors.includes(e.labels[0]),
  );
  // Replace any missing/foreign/ambiguous source options with localized peers.
  const others = entries
    .filter((e) => e !== correct && !alternatives.includes(e))
    .sort((a, b) => id(key + a.number).localeCompare(id(key + b.number)));
  return {
    key,
    world,
    subcategory,
    question,
    explain,
    reference,
    options: [correct, ...alternatives.concat(others).slice(0, 3)].map((e) => ({
      key: String(e.number),
      text: (l) => local(e.labels, l),
    })),
  };
}

const bump = (object, key) => (object[key] = (object[key] ?? 0) + 1);
export function adapt(snapshot, glossary, accessed) {
  const known = new Set(),
    ids = new Set(),
    rows = [],
    accepted = [],
    excluded = {},
    languages = {},
    categories = {},
    difficulty = {};
  for (const {
    record,
    generatedPath,
    path,
    language,
    category,
  } of snapshot.rows) {
    bump(languages, language);
    bump(categories, language + "/" + category);
    bump(difficulty, record.difficulty);
    if (ids.has(record.id)) {
      bump(excluded, "duplicateSourceId");
      continue;
    }
    ids.add(record.id);
    if (
      record.lang !== language ||
      !record.id.startsWith(language + "-" + category + "-") ||
      typeof record.prompt !== "string" ||
      !record.answer?.trim() ||
      !Array.isArray(record.distractors) ||
      !difficultyMap[record.difficulty - 1]
    ) {
      bump(excluded, "invalid");
      continue;
    }
    if (!generatedPath) {
      bump(excluded, "outsideVerifiedGeneratedLineage");
      continue;
    }
    if (record.asOf || record.source) {
      bump(excluded, "requiresSeparateSourceOrCurrencyReview");
      continue;
    }
    let fact = itemFact(record, category, glossary);
    if (!fact && category === "math") {
      const math = mathFact(record.prompt);
      if (math && math.answer === record.answer) {
        const opts = [
          record.answer,
          ...record.distractors.filter(
            (x) =>
              /^\d+$/.test(x) && String(Number(x)) === x && x !== record.answer,
          ),
        ];
        if (new Set(opts).size >= 4)
          fact = {
            ...math,
            world: "mathematik",
            subcategory: "mathematik-arithmetik",
            options: [...new Set(opts)]
              .slice(0, 4)
              .map((value) => ({ key: value, text: () => value })),
          };
      }
    }
    if (!fact) {
      bump(excluded, "outsideVerifiedTemplates");
      continue;
    }
    if (known.has(fact.key)) {
      bump(excluded, "duplicateCanonicalFact");
      continue;
    }
    known.add(fact.key);
    const canonicalId = id("open-quiz-bank/" + fact.key);
    const options = fact.options
      .map((opt, idx) => ({
        ...opt,
        id: id(canonicalId + "/" + opt.key),
        correct: idx === 0,
      }))
      .sort((a, b) => a.id.localeCompare(b.id, "en"));
    accepted.push({
      canonicalId,
      sourceId: record.id,
      path,
      generatedPath,
      factKey: fact.key,
    });
    for (const lang of contentLocales) {
      const sources = [
        {
          title: "Open Quiz Bank",
          author: "Tamino Martinius",
          url: repo + "/blob/" + revision + "/" + path,
          description: record.id,
        },
        ...(fact.reference ? [{ ...fact.reference, description: "" }] : []),
      ].map((s) => ({ ...s, accessed, status: "TO_CHECK", note: "" }));
      rows.push({
        identity: {
          key: lang + "." + fact.world + ".oqb-" + fact.key,
          world: fact.world,
          category: fact.subcategory,
          revision: 1,
        },
        draft: {
          schemaVersion: 1,
          language: lang,
          text: fact.question(lang),
          explanation: fact.explain(lang),
          difficulty: difficultyMap[record.difficulty - 1],
          timeLimit: 30,
          hints: [],
          tags: ["open-quiz-bank"],
          notes: "",
          sources,
          currency: fact.currency ?? null,
          translationOf: null,
          solution: {
            format: "MULTIPLE_CHOICE",
            options: options.map((o) => ({
              text: o.text(lang),
              correct: o.correct,
            })),
          },
          international: {
            canonicalId,
            languageSpecific: false,
            answerIds: options.map((o) => o.id),
            provenance: {
              source: "open-quiz-bank",
              reference: record.id,
              version: revision,
              license: "CC0-1.0",
            },
          },
        },
      });
    }
  }
  return { rows, accepted, excluded, languages, categories, difficulty };
}
