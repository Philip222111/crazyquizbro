import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { languages, topics } from "./collect.mjs";
import { inspectContent } from "../../question-content.mjs";
import { writePackages } from "../packages.mjs";

// The first field asks for a property of a named entity. The second states the resolved relation.
const wording = {
  hardware: [
    [
      "Who manufactured the computer or console «@»?",
      "The manufacturer credited for this hardware is #.",
    ],
    [
      "Wer stellte den Computer oder die Konsole «@» her?",
      "Als Hersteller dieser Hardware ist # angegeben.",
    ],
    [
      "Qui a fabriqué l’ordinateur ou la console «@» ?",
      "Le fabricant de ce matériel est #.",
    ],
    [
      "Chi ha prodotto il computer o la console «@»?",
      "Il produttore di questo hardware è #.",
    ],
    [
      "¿Quién fabricó el ordenador o la consola «@»?",
      "El fabricante de este equipo es #.",
    ],
    [
      "Quem fabricou o computador ou a consola «@»?",
      "O fabricante deste equipamento é #.",
    ],
  ],
  launcher: [
    [
      "Which launch vehicle was used to launch «@»?",
      "The launch vehicle recorded for «@» is #.",
    ],
    [
      "Mit welchem Trägersystem startete «@»?",
      "Für den Start von «@» kam das Trägersystem «#» zum Einsatz.",
    ],
    [
      "Quel lanceur a servi à lancer «@» ?",
      "Le lanceur employé pour «@» est #.",
    ],
    [
      "Con quale vettore è stato lanciato «@»?",
      "Il vettore utilizzato per «@» è #.",
    ],
    [
      "¿Qué vehículo de lanzamiento se usó para lanzar «@»?",
      "El vehículo de lanzamiento empleado para «@» fue #.",
    ],
    [
      "Que veículo lançador foi usado para lançar «@»?",
      "O veículo lançador utilizado para «@» foi #.",
    ],
  ],
  grape: [
    [
      "Which country is recorded as the origin of the grape variety «@»?",
      "The country of origin recorded for this grape variety is #.",
    ],
    [
      "Welches Land ist als Herkunftsland der Rebsorte «@» verzeichnet?",
      "Als Herkunftsland dieser Rebsorte ist # verzeichnet.",
    ],
    [
      "Quel pays est indiqué comme pays d’origine du cépage «@» ?",
      "Le pays d’origine indiqué pour ce cépage est #.",
    ],
    [
      "Quale paese è indicato come origine del vitigno «@»?",
      "Il paese di origine indicato per questo vitigno è #.",
    ],
    [
      "¿Qué país figura como lugar de origen de la variedad de uva «@»?",
      "El país de origen que consta para esta variedad es #.",
    ],
    [
      "Que país é indicado como origem da casta «@»?",
      "O país de origem indicado para esta casta é #.",
    ],
  ],
  satellite: [
    [
      "Which body does the natural satellite «@» orbit?",
      "The primary body in the orbit of «@» is #.",
    ],
    [
      "Welchen Himmelskörper umkreist der natürliche Satellit «@»?",
      "Der Zentralkörper der Umlaufbahn von «@» ist #.",
    ],
    [
      "Autour de quel astre le satellite naturel «@» gravite-t-il ?",
      "Le corps central de l’orbite de «@» est #.",
    ],
    [
      "Attorno a quale corpo celeste orbita il satellite naturale «@»?",
      "Il corpo centrale dell’orbita di «@» è #.",
    ],
    [
      "¿En torno a qué astro orbita el satélite natural «@»?",
      "El cuerpo central de la órbita de «@» es #.",
    ],
    [
      "Em torno de que astro orbita o satélite natural «@»?",
      "O corpo central da órbita de «@» é #.",
    ],
  ],
  browser: [
    [
      "Who is credited with developing the web browser «@»?",
      "The development credit for this browser goes to #.",
    ],
    [
      "Wem wird die Entwicklung des Webbrowsers «@» zugeschrieben?",
      "Als Entwickler dieses Browsers ist # angegeben.",
    ],
    [
      "À qui est attribué le développement du navigateur web «@» ?",
      "Le développement de ce navigateur est attribué à #.",
    ],
    [
      "A chi è attribuito lo sviluppo del browser «@»?",
      "Lo sviluppo di questo browser è attribuito a #.",
    ],
    [
      "¿A quién se atribuye el desarrollo del navegador web «@»?",
      "El desarrollo de este navegador se atribuye a #.",
    ],
    [
      "A quem é atribuído o desenvolvimento do navegador «@»?",
      "O desenvolvimento deste navegador é atribuído a #.",
    ],
  ],
  database: [
    [
      "Who is credited with developing the database system «@»?",
      "The developer credited for this relational database system is #.",
    ],
    [
      "Wem wird die Entwicklung des Datenbanksystems «@» zugeschrieben?",
      "Als Entwickler dieses relationalen Datenbanksystems ist # angegeben.",
    ],
    [
      "À qui est attribué le développement du système de bases de données «@» ?",
      "Le développement de ce système relationnel est attribué à #.",
    ],
    [
      "A chi è attribuito lo sviluppo del sistema di basi di dati «@»?",
      "Lo sviluppo di questo sistema relazionale è attribuito a #.",
    ],
    [
      "¿A quién se atribuye el desarrollo del sistema de bases de datos «@»?",
      "El desarrollo de este sistema relacional se atribuye a #.",
    ],
    [
      "A quem é atribuído o desenvolvimento do sistema de bases de dados «@»?",
      "O desenvolvimento deste sistema relacional é atribuído a #.",
    ],
  ],
  gameMusic: [
    [
      "Who composed music for the video game «@»?",
      "The composition credit for «@» goes to #.",
    ],
    [
      "Wer komponierte Musik für das Videospiel «@»?",
      "Die Musik zu «@» wird # zugeschrieben.",
    ],
    [
      "Qui a composé de la musique pour le jeu vidéo «@» ?",
      "La composition musicale de «@» est attribuée à #.",
    ],
    [
      "Chi ha composto musica per il videogioco «@»?",
      "La composizione musicale di «@» è attribuita a #.",
    ],
    [
      "¿Quién compuso música para el videojuego «@»?",
      "La composición musical de «@» se atribuye a #.",
    ],
    [
      "Quem compôs música para o videojogo «@»?",
      "A composição musical de «@» é atribuída a #.",
    ],
  ],
  currencyCode: [
    [
      "Which three-letter ISO 4217 code identifies the currency «@»?",
      "ISO 4217 assigns the alphabetic code # to this currency.",
    ],
    [
      "Welcher dreibuchstabige ISO-4217-Code bezeichnet die Währung «@»?",
      "Der alphabetische ISO-4217-Code für diese Währung lautet #.",
    ],
    [
      "Quel code ISO 4217 à trois lettres désigne la monnaie «@» ?",
      "La norme ISO 4217 attribue le code alphabétique # à cette monnaie.",
    ],
    [
      "Quale codice ISO 4217 di tre lettere identifica la valuta «@»?",
      "La norma ISO 4217 assegna a questa valuta il codice alfabetico #.",
    ],
    [
      "¿Qué código ISO 4217 de tres letras identifica la moneda «@»?",
      "La norma ISO 4217 asigna a esta moneda el código alfabético #.",
    ],
    [
      "Que código ISO 4217 de três letras identifica a moeda «@»?",
      "A norma ISO 4217 atribui a esta moeda o código alfabético #.",
    ],
  ],
  bird: [
    [
      "What is the scientific name of the bird known as «@»?",
      "The scientific name # consists of a genus name and a specific epithet.",
    ],
    [
      "Wie lautet der wissenschaftliche Name der Vogelart «@»?",
      "Der wissenschaftliche Name # setzt sich aus Gattungsnamen und Artepitheton zusammen.",
    ],
    [
      "Quel est le nom scientifique de l’espèce d’oiseau «@» ?",
      "Le nom scientifique # associe le nom du genre à une épithète spécifique.",
    ],
    [
      "Qual è il nome scientifico della specie di uccello «@»?",
      "Il nome scientifico # unisce il nome del genere e l’epiteto specifico.",
    ],
    [
      "¿Cuál es el nombre científico de la especie de ave «@»?",
      "El nombre científico # combina el nombre del género y el epíteto específico.",
    ],
    [
      "Qual é o nome científico da espécie de ave «@»?",
      "O nome científico # combina o nome do género com o epíteto específico.",
    ],
  ],
  news: [
    [
      "In what year was the news agency «@» founded?",
      "The news agency «@» was founded in #.",
    ],
    [
      "In welchem Jahr wurde die Nachrichtenagentur «@» gegründet?",
      "Das Gründungsjahr der Nachrichtenagentur «@» ist #.",
    ],
    [
      "En quelle année l’agence de presse «@» a-t-elle été fondée ?",
      "La fondation de l’agence de presse «@» remonte à #.",
    ],
    [
      "In che anno è stata fondata l’agenzia di stampa «@»?",
      "La fondazione dell’agenzia «@» risale al #.",
    ],
    [
      "¿En qué año se fundó la agencia de noticias «@»?",
      "La agencia de noticias «@» se fundó en #.",
    ],
    [
      "Em que ano foi fundada a agência de notícias «@»?",
      "A agência de notícias «@» foi fundada em #.",
    ],
  ],
  bias: [
    [
      "What is the namesake of the cognitive bias «@»?",
      "The name «@» refers to #.",
    ],
    [
      "Worauf geht der Name der kognitiven Verzerrung «@» zurück?",
      "Die Bezeichnung «@» verweist auf #.",
    ],
    [
      "À quoi le biais cognitif «@» doit-il son nom ?",
      "Le nom «@» fait référence à #.",
    ],
    [
      "Da chi o da cosa prende il nome la distorsione cognitiva «@»?",
      "Il nome «@» si riferisce a #.",
    ],
    [
      "¿A quién o a qué debe su nombre el sesgo cognitivo «@»?",
      "El nombre «@» hace referencia a #.",
    ],
    [
      "A quem ou a que deve o seu nome o viés cognitivo «@»?",
      "O nome «@» faz referência a #.",
    ],
  ],
  illusion: [
    [
      "What is the namesake of the optical illusion «@»?",
      "The name of the illusion refers to #.",
    ],
    [
      "Worauf geht der Name der optischen Täuschung «@» zurück?",
      "Die Bezeichnung der Täuschung verweist auf #.",
    ],
    [
      "À quoi l’illusion d’optique «@» doit-elle son nom ?",
      "Le nom de cette illusion fait référence à #.",
    ],
    [
      "Da chi o da cosa prende il nome l’illusione ottica «@»?",
      "Il nome dell’illusione si riferisce a #.",
    ],
    [
      "¿A quién o a qué debe su nombre la ilusión óptica «@»?",
      "El nombre de la ilusión hace referencia a #.",
    ],
    [
      "A quem ou a que deve o seu nome a ilusão de ótica «@»?",
      "O nome da ilusão faz referência a #.",
    ],
  ],
  languageCode: [
    [
      "What is the two-letter ISO 639-1 code for @?",
      "ISO 639-1 identifies this language with the code #.",
    ],
    [
      "Welchen zweibuchstabigen ISO-639-1-Code hat die Sprache «@»?",
      "In ISO 639-1 steht # für diese Sprache.",
    ],
    [
      "Quel est le code ISO 639-1 à deux lettres de la langue «@» ?",
      "La norme ISO 639-1 représente cette langue par le code #.",
    ],
    [
      "Qual è il codice ISO 639-1 di due lettere per la lingua «@»?",
      "La norma ISO 639-1 identifica questa lingua con il codice #.",
    ],
    [
      "¿Cuál es el código ISO 639-1 de dos letras del idioma «@»?",
      "La norma ISO 639-1 identifica esta lengua con el código #.",
    ],
    [
      "Qual é o código ISO 639-1 de duas letras da língua «@»?",
      "A norma ISO 639-1 identifica esta língua pelo código #.",
    ],
  ],
  symphony: [
    ["Who composed the symphony «@»?", "The score of «@» was composed by #."],
    ["Wer komponierte die Sinfonie «@»?", "Die Partitur zu «@» stammt von #."],
    ["Qui a composé la symphonie «@» ?", "La partition de «@» est de #."],
    ["Chi ha composto la sinfonia «@»?", "La partitura di «@» è di #."],
    ["¿Quién compuso la sinfonía «@»?", "La partitura de «@» es obra de #."],
    ["Quem compôs a sinfonia «@»?", "A partitura de «@» é de #."],
  ],
  play: [
    ["Who wrote the play «@»?", "The play «@» is a work by #."],
    ["Wer schrieb das Theaterstück «@»?", "Das Theaterstück «@» stammt von #."],
    ["Qui a écrit la pièce de théâtre «@» ?", "La pièce «@» est de #."],
    ["Chi ha scritto l’opera teatrale «@»?", "Il testo teatrale «@» è di #."],
    ["¿Quién escribió la obra de teatro «@»?", "La obra teatral «@» es de #."],
    ["Quem escreveu a peça de teatro «@»?", "A peça «@» é da autoria de #."],
  ],
  poem: [
    ["Who wrote the poem «@»?", "The poem «@» is by #."],
    ["Wer schrieb das Gedicht «@»?", "Das Gedicht «@» stammt von #."],
    ["Qui a écrit le poème «@» ?", "Le poème «@» est de #."],
    ["Chi ha scritto la poesia «@»?", "La poesia «@» è di #."],
    ["¿Quién escribió el poema «@»?", "El poema «@» es de #."],
    ["Quem escreveu o poema «@»?", "O poema «@» é da autoria de #."],
  ],
  architecture: [
    [
      "Which architect or practice designed «@»?",
      "The architectural design of «@» is attributed to #.",
    ],
    [
      "Von wem stammt der architektonische Entwurf für «@»?",
      "Der architektonische Entwurf für «@» wird # zugeschrieben.",
    ],
    [
      "Qui a conçu l’architecture de «@» ?",
      "La conception architecturale de «@» est attribuée à #.",
    ],
    [
      "Chi ha progettato l’architettura di «@»?",
      "Il progetto architettonico di «@» è attribuito a #.",
    ],
    [
      "¿Quién diseñó la arquitectura de «@»?",
      "El diseño arquitectónico de «@» se atribuye a #.",
    ],
    [
      "Quem concebeu a arquitetura de «@»?",
      "O projeto arquitetónico de «@» é atribuído a #.",
    ],
  ],
  book: [
    ["Who wrote the literary work «@»?", "The literary work «@» is by #."],
    [
      "Wer schrieb das literarische Werk «@»?",
      "Das literarische Werk «@» stammt von #.",
    ],
    [
      "Qui a écrit l’œuvre littéraire «@» ?",
      "L’œuvre littéraire «@» est de #.",
    ],
    [
      "Chi ha scritto l’opera letteraria «@»?",
      "L’opera letteraria «@» è di #.",
    ],
    [
      "¿Quién escribió la obra literaria «@»?",
      "La obra literaria «@» es de #.",
    ],
    [
      "Quem escreveu a obra literária «@»?",
      "A obra literária «@» é da autoria de #.",
    ],
  ],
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
wording.bridge = wording.architecture;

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
    typeof value === "number" || ["P218", "P498", "P225"].includes(prop)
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
      (key !== "hardware" ||
        languages.every((lang) => {
          const brand = norm(label(f.value, lang)).replace(
            / (inc|computer|corporation|ltd|co|company)( |$).*/,
            "",
          );
          return (
            brand.length < 3 ||
            !(" " + norm(f.labels[lang]) + " ").includes(" " + brand + " ")
          );
        })) &&
      (key !== "symphony" ||
        !/^symphony(?: no\.?| number)?\s*\d+\s*$/i.test(f.labels.en)) &&
      (key !== "constellation" ||
        !/^(?:HD|HIP|HR|TYC|BD|SAO|GJ|WDS|2MASS|V)\s*[0-9+-]/i.test(
          f.labels.en,
        )) &&
      (key !== "bird" ||
        languages.every(
          (lang) =>
            !f.labels[lang]
              .toLowerCase()
              .includes(String(f.value).toLowerCase()),
        )) &&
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
          difficulty: ["designer", "painter", "bird", "launcher"].includes(key)
            ? "HARD"
            : key === "hardware"
              ? "EASY"
              : "MEDIUM",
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
export async function build(
  dir,
  target,
  additionalSnapshots = [],
  earlierPackages = [],
) {
  const earlierIds = new Set();
  const earlierTexts = new Set();
  for (const previous of earlierPackages) {
    const report = await inspectContent(previous);
    if (report.issues.some((i) => i.level === "error"))
      throw Error("Invalid predecessor package");
    for (const { draft } of report.rows) {
      if (draft.international) earlierIds.add(draft.international.canonicalId);
      earlierTexts.add(draft.language + ":" + norm(draft.text));
    }
  }
  const groups = new Map();
  const labelOwners = new Map();
  const ambiguous = new Set();
  let repeatedFacts = 0;
  for (const folder of [dir, ...additionalSnapshots]) {
    for (const file of (await readdir(folder)).sort()) {
      const key = file.replace(/\.json$/, "");
      if (!wording[key]) continue;
      const data = JSON.parse(await readFile(join(folder, file), "utf8"));
      if (data.provider !== "Wikidata" || data.license !== "CC0-1.0")
        throw Error("Unexpected source");
      const drafts = makeDrafts(key, data);
      const local = new Map();
      for (const row of drafts) {
        const id = row.draft.international.canonicalId;
        const rows = local.get(id) ?? [];
        rows.push(row);
        local.set(id, rows);
      }
      for (const [id, rows] of local) {
        if (
          groups.has(id) ||
          earlierIds.has(id) ||
          rows.some((r) =>
            earlierTexts.has(r.draft.language + ":" + norm(r.draft.text)),
          )
        ) {
          repeatedFacts++;
          continue;
        }
        groups.set(id, rows);
        for (const { draft } of rows) {
          const text = draft.language + ":" + norm(draft.text);
          const previous = labelOwners.get(text);
          if (previous && previous !== id) {
            ambiguous.add(id);
            ambiguous.add(previous);
          }
          labelOwners.set(text, id);
        }
      }
      console.log(key, data.examined, local.size);
    }
  }
  const rows = [...groups]
    .filter(([id]) => !ambiguous.has(id))
    .flatMap(([, group]) => group);
  if (!rows.length) throw Error("No eligible facts");
  const report = await writePackages(target, rows, "WIKIDATA");
  console.log(
    "canonical",
    rows.length / 6,
    "versions",
    rows.length,
    "warnings",
    report.warnings,
    "duplicate facts",
    repeatedFacts,
    "ambiguous",
    ambiguous.size,
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [dir, target, ...rest] = process.argv.slice(2);
  await build(
    resolve(dir),
    resolve(target),
    (rest.includes("--exclude")
      ? rest.slice(0, rest.indexOf("--exclude"))
      : rest
    ).map((folder) => resolve(folder)),
    (rest.includes("--exclude")
      ? rest.slice(rest.indexOf("--exclude") + 1)
      : []
    ).map((folder) => resolve(folder)),
  );
}
