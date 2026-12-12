import { readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import {
  option,
  pick,
  sorted,
  all,
  eligibleLabels,
} from "../wikidata-topics/build.mjs";
import { compile, sourceOf } from "../wikidata-relations/build.mjs";
import { json, writePackages } from "../packages.mjs";
const hash = (x) => createHash("sha256").update(x).digest("hex");
const word = {
  tennis: [
    "Who won this singles title?",
    "Wer gewann diesen Einzeltitel?",
    "Qui a remporté ce titre en simple ?",
    "Chi vinse questo titolo di singolare?",
    "¿Quién ganó este título individual?",
    "Quem conquistou este título de singulares?",
  ],
  winner: [
    "Singles champion",
    "Titelgewinn im Einzel",
    "Titre en simple",
    "Titolo di singolare",
    "Título individual",
    "Título de singulares",
  ],
  change: [
    "A report lists the recipients of the Nobel Prize in Chemistry: @ in 2020, # in 2022. What was the percentage increase?",
    "Ein Bericht zählt @ Ausgezeichnete beim Chemie-Nobelpreis 2020 und # im Jahr 2022. Um wie viel Prozent ist die Zahl gestiegen?",
    "Un article compte @ lauréats du prix Nobel de chimie en 2020 et # en 2022. Quel est le pourcentage d’augmentation ?",
    "Un articolo conta @ vincitori del Nobel per la chimica nel 2020 e # nel 2022. Qual è l’aumento percentuale?",
    "Un informe cuenta @ personas premiadas con el Nobel de Química en 2020 y # en 2022. ¿Cuál fue el aumento porcentual?",
    "Uma notícia conta @ pessoas distinguidas com o Nobel da Química em 2020 e # em 2022. Qual foi o aumento percentual?",
  ],
  fraction: [
    "In 2020, the Nobel awards in Chemistry, Economic Sciences and Literature had @ recipients respectively. What fraction of these awards were shared?",
    "2020 wurden die Preise für Chemie, Wirtschaftswissenschaften und Literatur an jeweils @ Personen vergeben. Welcher Anteil dieser drei Preise wurde geteilt?",
    "En 2020, les prix de chimie, d’économie et de littérature ont eu respectivement @ lauréats. Quelle fraction de ces trois prix a été partagée ?",
    "Nel 2020 i premi per chimica, economia e letteratura ebbero rispettivamente @ vincitori. Quale frazione dei tre premi fu condivisa?",
    "En 2020 los premios de química, economía y literatura tuvieron respectivamente @ personas galardonadas. ¿Qué fracción de estos tres premios fue compartida?",
    "Em 2020 os prémios de química, economia e literatura distinguiram, respetivamente, @ pessoas. Que fração destes três prémios foi partilhada?",
  ],
  median: [
    "The 2020 Nobel awards in Physics, Chemistry and Literature had @ recipients respectively. What is the median of these three counts?",
    "Bei den Nobelpreisen für Physik, Chemie und Literatur 2020 wurden jeweils @ Personen ausgezeichnet. Wie gross ist der Median dieser drei Anzahlen?",
    "Les prix Nobel de physique, de chimie et de littérature en 2020 ont eu respectivement @ lauréats. Quelle est la médiane de ces trois effectifs ?",
    "I Nobel per fisica, chimica e letteratura nel 2020 ebbero rispettivamente @ vincitori. Qual è la mediana di questi tre conteggi?",
    "Los premios Nobel de física, química y literatura de 2020 tuvieron respectivamente @ personas galardonadas. ¿Cuál es la mediana de estos tres recuentos?",
    "Os prémios Nobel da física, química e literatura em 2020 distinguiram, respetivamente, @ pessoas. Qual é a mediana destas três contagens?",
  ],
  total: [
    "A chart counts the 2022 Nobel prizes in Chemistry, Physics and Literature as three awards. The categories had @ different recipients respectively. How many people should a chart of recipients show in total?",
    "Ein Diagramm zählt die Nobelpreise für Chemie, Physik und Literatur 2022 als drei Preise. Die Kategorien hatten jeweils @ verschiedene Ausgezeichnete. Wie viele Personen muss ein Diagramm der Ausgezeichneten insgesamt zeigen?",
    "Un graphique compte trois prix Nobel en 2022 pour la chimie, la physique et la littérature. Ces catégories ont eu respectivement @ lauréats distincts. Combien de personnes un graphique des lauréats doit-il compter en tout ?",
    "Un grafico conta tre premi Nobel nel 2022 per chimica, fisica e letteratura. Le categorie ebbero rispettivamente @ vincitori distinti. Quante persone dovrebbe mostrare in totale un grafico dei vincitori?",
    "Un gráfico cuenta tres premios Nobel de 2022 para química, física y literatura. Las categorías tuvieron respectivamente @ personas galardonadas distintas. ¿Cuántas personas debe representar en total un gráfico de galardonados?",
    "Um gráfico conta três prémios Nobel em 2022 para química, física e literatura. As categorias distinguiram, respetivamente, @ pessoas diferentes. Quantas pessoas deve representar ao todo um gráfico dos galardoados?",
  ],
  reason: [
    "The baseline is the original count.",
    "Die Ausgangsanzahl ist die Bezugsgrösse.",
    "La base du calcul est l’effectif initial.",
    "La base di calcolo è il conteggio iniziale.",
    "La base del cálculo es el recuento inicial.",
    "A base de cálculo é a contagem inicial.",
  ],
  shared: [
    "A shared award has at least two recipients.",
    "Ein geteilter Preis hat mindestens zwei Ausgezeichnete.",
    "Un prix partagé compte au moins deux lauréats.",
    "Un premio condiviso ha almeno due vincitori.",
    "Un premio compartido tiene al menos dos personas galardonadas.",
    "Um prémio partilhado distingue pelo menos duas pessoas.",
  ],
  middle: [
    "The median is the middle of the sorted counts.",
    "Der Median liegt in der Mitte der sortierten Anzahlen.",
    "La médiane est la valeur centrale de la série ordonnée.",
    "La mediana è il valore centrale della serie ordinata.",
    "La mediana es el valor central de los recuentos ordenados.",
    "A mediana é o valor central das contagens ordenadas.",
  ],
  unit: [
    "Each recipient counts once.",
    "Jede ausgezeichnete Person zählt einmal.",
    "Chaque personne lauréate compte une fois.",
    "Ogni persona premiata si conta una volta.",
    "Cada persona galardonada cuenta una vez.",
    "Cada pessoa galardoada conta uma vez.",
  ],
};
const specs = [
  [
    "change",
    [
      [2020, "che"],
      [2022, "che"],
    ],
  ],
  [
    "fraction",
    [
      [2020, "che"],
      [2020, "eco"],
      [2020, "lit"],
    ],
  ],
  [
    "median",
    [
      [2020, "phy"],
      [2020, "che"],
      [2020, "lit"],
    ],
  ],
  [
    "total",
    [
      [2022, "che"],
      [2022, "phy"],
      [2022, "lit"],
    ],
  ],
];
export function dataQuestions(d) {
  const out = [];
  for (const [id, items] of specs) {
    const groups = items.map(([year, code]) =>
      d.years.find((g) => g.year === year && g.code === code),
    );
    if (groups.some((g) => !g?.recipients?.length)) continue;
    const counts = groups.map((g) => g.recipients.length),
      key = "news-data-" + id + "-" + items[0][0];
    let correct,
      choices,
      extra = "",
      proof,
      tag;
    if (id === "change") {
      const [a, b] = counts;
      correct = String((100 * (b - a)) / a) + " %";
      choices = ["0 %", "25 %", "50 %", "100 %"];
      extra = String(b);
      tag = "reason";
      proof = "(" + b + " − " + a + ") ÷ " + a + " × 100 = " + correct + ".";
    }
    if (id === "fraction") {
      const n = counts.filter((v) => v > 1).length;
      correct = n + "/" + counts.length;
      choices = ["0/3", "1/3", "2/3", "3/3"];
      tag = "shared";
      proof = correct + ".";
    }
    if (id === "median") {
      const sorted = [...counts].sort((a, b) => a - b);
      correct = String(sorted[1]);
      choices = ["1", "2", "3", "6"];
      tag = "middle";
      proof = sorted.join(" ≤ ") + ". " + correct + ".";
    }
    if (id === "total") {
      const n = counts.reduce((a, b) => a + b, 0),
        unique = new Set(
          groups.flatMap((g) => g.recipients.map((r) => r.subject)),
        );
      if (unique.size !== n) continue;
      correct = String(n);
      choices = ["3", "5", "6", "7"];
      tag = "unit";
      proof = counts.join(" + ") + " = " + n + ".";
    }
    if (!choices.includes(correct))
      throw Error("Dated comparison changed; review required");
    const yes = option(correct, all(correct));
    const primary = groups[0].recipients[0],
      f = {
        ...primary,
        statement:
          "derived/" + key + "/" + hash(JSON.stringify(groups)).slice(0, 16),
      };
    const sources = groups.map((g) =>
      sourceOf(
        "https://www.nobelprize.org/prizes/" +
          {
            che: "chemistry",
            phy: "physics",
            eco: "economic-sciences",
            lit: "literature",
          }[g.code] +
          "/" +
          g.year +
          "/summary/",
        "Nobel Prize Outreach",
        d.accessed,
      ),
    );
    out.push(
      ...compile({
        key,
        property: id,
        world: "aktualitaet",
        category: "daten-nachrichten",
        f,
        yes,
        choices: pick(
          yes,
          choices.map((v) => option(v, all(v))),
          key,
        ),
        question: (_l, i) =>
          word[id][i]
            .replace(
              "@",
              id === "change" ? String(counts[0]) : counts.join(" / "),
            )
            .replace("#", extra),
        explain: (_l, i) => proof + " " + word[tag][i],
        sources,
        date: d.accessed,
        level: "MEDIUM",
      }),
    );
  }
  return out;
}
function tennis(d, peers) {
  const result = [];
  for (const f of eligibleLabels(d.rows)) {
    const m = f.labels.en.match(
      /^(\d{4}) Wimbledon Championships [–—-] (men|women)['’]s singles$/i,
    );
    if (!m) continue;
    const gender = m[2],
      peer = {
        ...Object.fromEntries(
          Object.entries(peers).filter(([, v]) => v.gender === gender),
        ),
        ...Object.fromEntries(
          d.rows
            .filter(
              (r) =>
                r.labels.en.includes(gender + "'s singles") &&
                !(!gender.startsWith("wo") && r.labels.en.includes("women")),
            )
            .map((r) => [r.answer, d.answers[r.answer]]),
        ),
      };
    const yes = option(f.answer, d.answers[f.answer].labels),
      key = f.subject + "-P1346";
    result.push(
      ...compile({
        key,
        property: "P1346",
        world: "sport",
        category: "tennis",
        f,
        yes,
        choices: pick(
          yes,
          sorted(
            Object.entries(peer).map(([id, o]) => option(id, o.labels)),
            key,
          ),
          key,
        ),
        question: (l, i) => f.labels[l] + " — " + word.tennis[i],
        explain: (l, i) =>
          word.winner[i] + " (" + m[1] + ") — " + yes.labels[l] + ".",
        sources: [
          sourceOf(
            "https://www.wimbledon.com/pdf/2025_Wimbledon_Compendium_W_250617.pdf",
            "Wimbledon Compendium",
            d.accessed,
          ),
        ],
        date: d.accessed,
        level: "HARD",
      }),
    );
  }
  return result;
}
export async function build(dir, target) {
  const raw = await readFile(join(dir, "../wikidata-relations/awards.json")),
    w = await readFile(join(dir, "wimbledon.json")),
    p = await readFile(join(dir, "verified-peers.json"));
  const metrics = dataQuestions(JSON.parse(raw)),
    sport = tennis(JSON.parse(w), JSON.parse(p));
  const report = await writePackages(
    target,
    [...metrics, ...sport],
    "WIKIDATA",
  );
  const file = join(dir, "manifest.json"),
    body = json({
      source: "Wikidata",
      license: "CC0-1.0",
      awardHash: hash(raw),
      tennisHash: hash(w),
      peersHash: hash(p),
      calculatedNewsMetrics: metrics.length / 6,
      tennisSingles: sport.length / 6,
      canonical: report.manifest.canonicalCount,
      versions: report.manifest.questionCount,
      warnings: report.warnings,
    });
  try {
    await writeFile(file, body, { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST" || (await readFile(file, "utf8")) !== body)
      throw Error("Existing manifest differs");
  }
  console.log(body);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await build(process.argv[2], process.argv[3]);
