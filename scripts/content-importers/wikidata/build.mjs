import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { languages, topics } from "./collect.mjs";
import { writePackages } from "../packages.mjs";

// The first field asks for a property of a named entity. The second states the resolved relation.
const wording = {
  director: [
    ["Who directed the film «@»?", "The director credited for «@» is #."],
    ["Wer führte beim Film «@» Regie?", "Bei «@» führte # Regie."],
    ["Qui a réalisé le film «@» ?", "La réalisation de «@» est signée #."],
    ["Chi ha diretto il film «@»?", "La regia di «@» è di #."],
    [
      "¿Quién dirigió la película «@»?",
      "La dirección de «@» estuvo a cargo de #.",
    ],
    ["Quem dirigiu o filme «@»?", "A direção de «@» é de #."],
  ],
  painter: [
    ["Who painted «@»?", "The painting «@» is the work of #."],
    ["Wer malte «@»?", "Das Gemälde «@» stammt von #."],
    ["Qui a peint «@» ?", "Le tableau «@» est une œuvre de #."],
    ["Chi ha dipinto «@»?", "Il dipinto «@» è opera di #."],
    ["¿Quién pintó «@»?", "El cuadro «@» es obra de #."],
    ["Quem pintou «@»?", "A pintura «@» é uma obra de #."],
  ],
  developer: [
    [
      "Who developed the video game «@»?",
      "The development credit for «@» goes to #.",
    ],
    ["Wer entwickelte das Videospiel «@»?", "«@» wurde von # entwickelt."],
    [
      "Qui a développé le jeu vidéo «@» ?",
      "Le développement de «@» est attribué à #.",
    ],
    [
      "Chi ha sviluppato il videogioco «@»?",
      "Lo sviluppo di «@» è attribuito a #.",
    ],
    [
      "¿Quién desarrolló el videojuego «@»?",
      "El desarrollo de «@» se atribuye a #.",
    ],
    [
      "Quem desenvolveu o jogo eletrónico «@»?",
      "O desenvolvimento de «@» é atribuído a #.",
    ],
  ],
  designer: [
    [
      "Who designed the programming language @?",
      "# designed the programming language @.",
    ],
    [
      "Wer entwarf die Programmiersprache @?",
      "# entwarf die Programmiersprache @.",
    ],
    [
      "Qui a conçu le langage de programmation @ ?",
      "# a conçu le langage de programmation @.",
    ],
    [
      "Chi ha progettato il linguaggio di programmazione @?",
      "Il linguaggio @ è stato progettato da #.",
    ],
    [
      "¿Quién diseñó el lenguaje de programación @?",
      "El diseño del lenguaje @ se atribuye a #.",
    ],
    [
      "Quem concebeu a linguagem de programação @?",
      "A conceção da linguagem @ é atribuída a #.",
    ],
  ],
  element: [
    [
      "What is the atomic number of the element @?",
      "An atom of @ has # protons in its nucleus.",
    ],
    [
      "Welche Ordnungszahl hat das Element @?",
      "Der Atomkern des Elements @ enthält # Protonen.",
    ],
    [
      "Quel est le numéro atomique de l’élément «@» ?",
      "Le noyau d’un atome de cet élément contient # protons.",
    ],
    [
      "Qual è il numero atomico dell’elemento «@»?",
      "Il nucleo di un atomo di questo elemento contiene # protoni.",
    ],
    [
      "¿Cuál es el número atómico del elemento «@»?",
      "El núcleo de un átomo de este elemento contiene # protones.",
    ],
    [
      "Qual é o número atómico do elemento «@»?",
      "O núcleo de um átomo deste elemento contém # protões.",
    ],
  ],
  novelist: [
    ["Who wrote the novel «@»?", "The novel «@» was written by #."],
    ["Wer schrieb den Roman «@»?", "Der Roman «@» stammt von #."],
    ["Qui a écrit le roman «@» ?", "Le roman «@» est de #."],
    ["Chi ha scritto il romanzo «@»?", "Il romanzo «@» è opera di #."],
    ["¿Quién escribió la novela «@»?", "La novela «@» es obra de #."],
    ["Quem escreveu o romance «@»?", "O romance «@» é de #."],
  ],
  composer: [
    ["Who composed the music for the opera «@»?", "The score of «@» is by #."],
    [
      "Wer komponierte die Musik zur Oper «@»?",
      "Die Partitur zu «@» stammt von #.",
    ],
    [
      "Qui a composé la musique de l’opéra «@» ?",
      "La partition de «@» est de #.",
    ],
    [
      "Chi ha composto la musica dell’opera «@»?",
      "La partitura di «@» è di #.",
    ],
    [
      "¿Quién compuso la música de la ópera «@»?",
      "La partitura de «@» es obra de #.",
    ],
    ["Quem compôs a música da ópera «@»?", "A partitura de «@» é de #."],
  ],
  constellation: [
    [
      "In which constellation is the star @?",
      "Seen from Earth, @ lies within the boundaries of the constellation #.",
    ],
    [
      "In welchem Sternbild liegt der Stern @?",
      "Von der Erde aus liegt @ innerhalb der Grenzen des Sternbilds «#».",
    ],
    [
      "Dans quelle constellation se trouve l’étoile @ ?",
      "Vue de la Terre, @ se situe dans les limites de la constellation «#».",
    ],
    [
      "In quale costellazione si trova la stella @?",
      "Vista dalla Terra, @ si trova entro i confini della costellazione «#».",
    ],
    [
      "¿En qué constelación está la estrella @?",
      "Vista desde la Tierra, @ está dentro de los límites de la constelación «#».",
    ],
    [
      "Em que constelação fica a estrela @?",
      "Vista da Terra, @ situa-se nos limites da constelação «#».",
    ],
  ],
};
function uuid(key) {
  const buf = createHash("sha256")
    .update("mindclash:wd:v1:" + key)
    .digest()
    .subarray(0, 16);
  buf[6] = (buf[6] & 15) | 128;
  buf[8] = (buf[8] & 63) | 128;
  const h = buf.toString("hex");
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    h.slice(12, 16),
    h.slice(16, 20),
    h.slice(20),
  ].join("-");
}
const norm = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const render = (template, subject, answer) =>
  template.replace(/[@#]/g, (mark) => (mark === "@" ? subject : answer));
function makeDrafts(key, data) {
  const [, prop, world, category] = topics[key];
  const label = (value, lang) =>
    typeof value === "number"
      ? String(value)
      : data.answers[value].labels[lang];
  const counts = new Map();
  const distinct = new Map(data.rows.map((r) => [r.subject, r]));
  for (const f of distinct.values())
    for (const lang of languages) {
      const n = lang + ":" + norm(f.labels[lang]);
      counts.set(n, (counts.get(n) || 0) + 1);
    }
  const facts = [...distinct.values()].filter(
    (f) =>
      (key !== "element" ||
        (Number.isInteger(f.value) && f.value >= 1 && f.value <= 118)) &&
      languages.every(
        (lang) =>
          counts.get(lang + ":" + norm(f.labels[lang])) === 1 &&
          norm(f.labels[lang]) !== norm(label(f.value, lang)),
      ),
  );
  const values = [...new Set(facts.map((r) => r.value))];
  return facts.flatMap((f) => {
    const id = f.subject + "-" + prop;
    const other = values
      .filter((v) => v !== f.value)
      .sort((a, b) =>
        uuid(id + ":" + a).localeCompare(uuid(id + ":" + b), "en"),
      );
    const options = [f.value];
    for (const v of other) {
      if (
        languages.every(
          (lang) =>
            !options.some((o) => norm(label(o, lang)) === norm(label(v, lang))),
        )
      )
        options.push(v);
      if (options.length === 4) break;
    }
    if (options.length !== 4) return [];
    options.sort((a, b) =>
      uuid(id + ":order:" + a).localeCompare(uuid(id + ":order:" + b), "en"),
    );
    const provenance = {
      source: "wikidata",
      version: String(f.revision),
      reference: f.statement,
      license: "CC0-1.0",
    };
    return languages.map((language, i) => {
      const subject = f.labels[language],
        correct = label(f.value, language);
      const [prompt, feedback] = wording[key][i];
      return {
        identity: {
          key: language + "." + world + ".wd-" + id.toLowerCase(),
          revision: 1,
          world,
          category: world + "-" + category,
        },
        draft: {
          schemaVersion: 1,
          language,
          difficulty:
            key === "designer" || key === "painter" ? "HARD" : "MEDIUM",
          text: render(prompt, subject, correct),
          explanation: render(feedback, subject, correct),
          timeLimit: 30,
          hints: [],
          tags: [],
          notes: "",
          sources: [
            {
              title: "Wikidata · " + f.subject,
              author: "Wikidata",
              url:
                "https://www.wikidata.org/w/index.php?title=" +
                f.subject +
                "&oldid=" +
                f.revision,
              accessed: data.fetched.slice(0, 10),
              description: f.statement,
              note: "",
              status: "TO_CHECK",
            },
          ],
          currency: null,
          translationOf: null,
          solution: {
            format: "MULTIPLE_CHOICE",
            options: options.map((v) => ({
              text: label(v, language),
              correct: v === f.value,
            })),
          },
          international: {
            canonicalId: uuid(id),
            answerIds: options.map((v) => uuid("answer:" + prop + ":" + v)),
            languageSpecific: false,
            provenance,
          },
        },
      };
    });
  });
}
export async function build(dir, target) {
  const rows = [];
  for (const file of (await readdir(dir)).sort()) {
    const key = file.replace(/\.json$/, "");
    if (!wording[key]) continue;
    const data = JSON.parse(await readFile(join(dir, file), "utf8"));
    if (data.provider !== "Wikidata" || data.license !== "CC0-1.0")
      throw Error("Unexpected source");
    const drafts = makeDrafts(key, data);
    rows.push(...drafts);
    console.log(key, data.examined, drafts.length / languages.length);
  }
  if (!rows.length) throw Error("No eligible facts");
  const report = await writePackages(target, rows, "WIKIDATA");
  console.log(
    "canonical",
    rows.length / 6,
    "versions",
    rows.length,
    "warnings",
    report.warnings,
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await build(resolve(process.argv[2]), resolve(process.argv[3]));
