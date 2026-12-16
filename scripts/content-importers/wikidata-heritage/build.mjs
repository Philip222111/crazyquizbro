import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentLocales as languages } from "../../question-content.mjs";
import { compile, sharesName, sourceOf } from "../wikidata-relations/build.mjs";
import {
  option,
  pick,
  sorted,
  eligibleLabels,
} from "../wikidata-topics/build.mjs";
import { specs } from "./collect.mjs";
import { json, writePackages } from "../packages.mjs";
const q = {
  domains: [
    "Which country is assigned this Internet country-code top-level domain?",
    "Welchem Land ist diese länderspezifische Top-Level-Domain zugeordnet?",
    "À quel pays ce domaine national de premier niveau est-il attribué ?",
    "A quale Paese è assegnato questo dominio Internet nazionale di primo livello?",
    "¿A qué país se asigna este dominio de nivel superior geográfico de Internet?",
    "A que país está atribuído este domínio de topo geográfico da Internet?",
  ],
  heroes: [
    "Who is identified as the mother in the genealogy cited from @?",
    "Wer wird in der angeführten Überlieferung aus «@» als Mutter genannt?",
    "Qui est désignée comme mère dans la généalogie citée d’après « @ » ?",
    "Chi è indicata come madre nella genealogia citata da «@»?",
    "¿Quién figura como madre en la genealogía citada de «@»?",
    "Quem é indicada como mãe na genealogia citada de «@»?",
  ],
  dynasties: [
    "Which ruling family did this ancient ruler belong to?",
    "Welchem Herrscherhaus gehörte diese Person in der Antike an?",
    "À quelle famille régnante de l’Antiquité cette personne appartenait-elle ?",
    "A quale famiglia regnante apparteneva questa persona nell’antichità?",
    "¿A qué familia gobernante de la Antigüedad pertenecía esta persona?",
    "A que família reinante da Antiguidade pertencia esta pessoa?",
  ],
  sport2020: [
    "Who won the gold medal in this individual event?",
    "Wer gewann in diesem Einzelwettbewerb die Goldmedaille?",
    "Qui a remporté la médaille d’or dans cette épreuve individuelle ?",
    "Chi vinse la medaglia d’oro in questa gara individuale?",
    "¿Quién ganó la medalla de oro en esta prueba individual?",
    "Quem ganhou a medalha de ouro nesta prova individual?",
  ],
  textilesMuseum: [
    "Which museum collection holds this series of tapestries?",
    "Zu welcher Museumssammlung gehört diese Tapisserieserie?",
    "À quelle collection muséale appartient cette série de tapisseries ?",
    "A quale raccolta museale appartiene questa serie di arazzi?",
    "¿A qué colección museística pertenece esta serie de tapices?",
    "A que coleção museológica pertence esta série de tapeçarias?",
  ],
  astronomyNames: [
    "In which country is the place that gave this asteroid its name?",
    "In welchem Land liegt der Ort, nach dem dieser Asteroid benannt wurde?",
    "Dans quel pays se trouve le lieu ayant donné son nom à cet astéroïde ?",
    "In quale Paese si trova il luogo che ha dato il nome a questo asteroide?",
    "¿En qué país se encuentra el lugar que dio nombre a este asteroide?",
    "Em que país se encontra o local que deu o nome a este asteroide?",
  ],
};
const feedback = {
  domains: [
    "In the Domain Name System, the final label is the top-level domain. A country-code domain does not prove where a server is located.",
    "Im Domain Name System ist das letzte Label die Top-Level-Domain. Eine Länderkennung belegt den Standort des Servers nicht.",
    "Dans le DNS, le dernier libellé désigne le domaine de premier niveau. Un domaine national ne prouve pas où se trouve le serveur.",
    "Nel DNS l’ultima etichetta identifica il dominio di primo livello. Un dominio nazionale non dimostra dove si trovi il server.",
    "En el DNS, la última etiqueta identifica el dominio de nivel superior. Un dominio territorial no demuestra dónde está el servidor.",
    "No DNS, a última etiqueta identifica o domínio de topo. Um domínio nacional não demonstra onde se encontra o servidor.",
  ],
  heroes: [
    "mother → child",
    "Mutter → Kind",
    "mère → enfant",
    "madre → figlio o figlia",
    "madre → hijo o hija",
    "mãe → filho ou filha",
  ],
  dynasties: [
    "dynastic affiliation",
    "Zugehörigkeit zum Herrscherhaus",
    "appartenance dynastique",
    "appartenenza dinastica",
    "pertenencia dinástica",
    "filiação dinástica",
  ],
  sport2020: [
    "Olympic gold",
    "Olympische Goldmedaille",
    "Médaille d’or olympique",
    "Medaglia d’oro olimpica",
    "Medalla de oro olímpica",
    "Medalha de ouro olímpica",
  ],
  textilesMuseum: [
    "Museum collection",
    "Museumssammlung",
    "Collection muséale",
    "Collezione museale",
    "Colección museística",
    "Coleção museológica",
  ],
  astronomyNames: [
    "asteroid → namesake → country",
    "Asteroid → Namensgeber → Land",
    "astéroïde → lieu éponyme → pays",
    "asteroide → luogo eponimo → Paese",
    "asteroide → lugar epónimo → país",
    "asteroide → local epónimo → país",
  ],
};
const category = {
  domains: ["technologie", "internet"],
  heroes: ["mystery", "legenden"],
  dynasties: ["geschichte", "antike"],
  sport2020: ["aktualitaet", "ereignisse-der-2020er"],
  textilesMuseum: ["handwerk", "textil"],
  astronomyNames: ["kuriositaeten", "sprachkuriositaeten"],
};
const individual = (name) =>
  !/(team|doubles|tournament|relay|pairs|duet)/i.test(name) &&
  /(?:men’s|women’s|men's|women's)/i.test(name);
const gender = (name) => (/women/i.test(name) ? "women" : "men");
function contextTitle(c, f) {
  const works = c.heroes[f.subject]?.cited ?? [];
  return works
    .map((q) => c.works[q])
    .find(
      (w) =>
        w &&
        w.title.length <= 140 &&
        !/[<>\p{Cf}\p{Cc}]/u.test(w.title) &&
        !languages.some((l) => sharesName(w.title, f.labels[l])),
    );
}
export function drafts(d, c) {
  const k = d.key;
  if (!q[k]) return [];
  const [world, cat] = category[k];
  const records = eligibleLabels(d.rows);
  const allAnswers = {
    ...(d.answers ?? {}),
    ...(k === "textilesMuseum" ? c.museums : {}),
  };
  const field = k === "domains" ? "P78" : specs[k].prop;
  const output = [],
    seenParents = {};
  for (const f of records) {
    if (k === "dynasties" && (!c.dynasties[f.subject] || output.length >= 600))
      continue;
    if (k === "heroes" && output.length >= 600) continue;
    const key = f.subject + "-" + field,
      yr = Number(d.accessed.slice(0, 4));
    let aid = f.answer,
      yes,
      pool,
      work,
      sources = [],
      currency = null;
    if (k === "domains") {
      aid = f.subject;
      yes = option(aid, f.labels);
      const neighbours = records.filter((o) => o.iso[0] === f.iso[0]);
      const further = records.filter((o) => o.iso[0] !== f.iso[0]);
      pool = [
        ...sorted(
          neighbours.map((o) => option(o.subject, o.labels)),
          key,
        ),
        ...sorted(
          further.map((o) => option(o.subject, o.labels)),
          key,
        ),
      ];
      sources = [
        sourceOf(
          "https://www.iana.org/domains/root/db/" + f.code.slice(1) + ".html",
          "IANA Root Zone Database",
          d.accessed,
        ),
      ];
      currency = {
        nextReview: yr + 1 + "-06-01",
        validUntil: yr + 1 + "-12-31",
      };
    } else {
      if (k === "astronomyNames") {
        aid = d.places[f.answer].country;
        const place = d.places[f.answer];
        sources = [
          sourceOf(
            "https://www.wikidata.org/w/index.php?title=" +
              f.answer +
              "&oldid=" +
              place.revision,
            "Wikidata · " + f.answer,
            d.accessed,
          ),
        ];
      }
      yes = option(aid, allAnswers[aid].labels);
      if (languages.some((l) => sharesName(f.labels[l], yes.labels[l])))
        continue;
      if (k === "heroes") {
        work = contextTitle(c, f);
        if (
          !work ||
          (seenParents[aid] ?? 0) >= 4 ||
          languages.some((l) => sharesName(work.title, yes.labels[l]))
        )
          continue;
        sources = [
          sourceOf(
            "https://www.wikidata.org/w/index.php?title=" +
              work.id +
              "&oldid=" +
              work.revision,
            work.title,
            d.accessed,
          ),
        ];
      }
      if (k === "sport2020") {
        if (!individual(f.labels.en)) continue;
        pool = sorted(
          records
            .filter(
              (o) =>
                individual(o.labels.en) &&
                gender(o.labels.en) === gender(f.labels.en),
            )
            .map((o) => option(o.answer, allAnswers[o.answer].labels)),
          key,
        );
      } else
        pool = sorted(
          Object.entries(allAnswers).map(([id, r]) => option(id, r.labels)),
          key,
        );
    }
    const choices = pick(yes, pool, key);
    if (!choices) continue;
    if (k === "heroes") seenParents[aid] = (seenParents[aid] ?? 0) + 1;
    const question = (l, i) =>
      (k === "domains" ? f.code + " (" + yr + ")" : f.labels[l]) +
      " — " +
      q[k][i].replace("@", work?.title ?? "");
    function explain(l, i) {
      if (k === "domains")
        return f.code + " — " + f.labels[l] + ". " + feedback.domains[i];
      if (k === "heroes")
        return (
          feedback.heroes[i] + " — " + yes.labels[l] + " → " + f.labels[l] + "."
        );
      if (k === "astronomyNames")
        return (
          feedback[k][i] +
          " — " +
          f.labels[l] +
          " → " +
          d.places[f.answer].labels[l] +
          " → " +
          yes.labels[l] +
          "."
        );
      return feedback[k][i] + " — " + yes.labels[l] + " (" + f.labels[l] + ").";
    }
    const athletics =
      k === "sport2020" && /^athletics at the /i.test(f.labels.en);
    output.push(
      ...compile({
        key,
        property: k === "domains" ? "country-code-domain-allocation" : field,
        world: athletics ? "sport" : world,
        category: athletics ? "leichtathletik" : cat,
        f,
        yes,
        choices,
        question,
        explain,
        sources,
        date: d.accessed,
        currency,
        level: k === "domains" ? "MEDIUM" : "HARD",
      }),
    );
  }
  return output;
}
export async function build(dir, target) {
  const context = JSON.parse(await readFile(join(dir, "context.json"), "utf8")),
    rows = [],
    counts = {},
    hashes = {};
  for (const k of [...Object.keys(specs), "domains"]) {
    const raw = await readFile(join(dir, k + ".json")),
      d = JSON.parse(raw);
    if (d.key !== k || d.provider !== "Wikidata" || d.license !== "CC0-1.0")
      throw Error("Unexpected source");
    hashes[k] = createHash("sha256").update(raw).digest("hex");
    const batch = drafts(d, context);
    rows.push(...batch);
    counts[k] = {
      examined: d.examined,
      eligible: d.rows.length,
      accepted: batch.length / 6,
    };
  }
  const report = await writePackages(target, rows, "WIKIDATA"),
    path = join(dir, "manifest.json");
  const body = json({
    provider: "Wikidata",
    license: "CC0-1.0",
    hashes,
    counts,
    canonical: rows.length / 6,
    variants: rows.length,
    warnings: report.warnings,
  });
  try {
    await writeFile(path, body, { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST" || (await readFile(path, "utf8")) !== body)
      throw Error("Existing manifest differs");
  }
  console.log(body);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await build(process.argv[2], process.argv[3]);
