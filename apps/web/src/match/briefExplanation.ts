import type { Locale } from "@mindclash/shared";

// Only format evidence already released for this player's question.
// The primary value and optional supporting fact are bound to that same row.
type Copy = readonly [
  de: string,
  en: string,
  fr: string,
  it: string,
  es: string,
  pt: string,
];
const position = { de: 0, en: 1, fr: 2, it: 3, es: 4, pt: 5 } as const;
const relations: [RegExp, Copy][] = [
  [
    /^(Sender|Network|Diffuseur|Emittente|Cadena|Emissora)$/,
    [
      "«@» lief bei #",
      "«@» aired on #",
      "«@» a été diffusé sur #",
      "«@» è andato in onda su #",
      "«@» se emitió en #",
      "«@» foi transmitido por #",
    ],
  ],
  [
    /^(Teil von|Part of|Partie de|Parte di|Parte de)$/,
    [
      "«@» ist Teil von «#»",
      "«@» is part of «#»",
      "«@» fait partie de «#»",
      "«@» fa parte di «#»",
      "«@» forma parte de «#»",
      "«@» faz parte de «#»",
    ],
  ],
  [
    /^(Staatsangehörigkeit|Citizenship|Nationalité|Cittadinanza|Nacionalidad|Nacionalidade)$/,
    [
      "Für @ ist die Staatsangehörigkeit «#» belegt",
      "@ is listed as a citizen of #",
      "La nationalité indiquée pour @ est «#»",
      "La cittadinanza indicata per @ è «#»",
      "La nacionalidad registrada para @ corresponde a «#»",
      "A nacionalidade registada para @ corresponde a «#»",
    ],
  ],
  [
    /^(Sprache|Language|Langue|Lingua|Idioma|Língua)$/,
    [
      "@ verwendete die Sprache #",
      "@ used the language #",
      "@ utilisait la langue «#»",
      "@ usava la lingua «#»",
      "@ usaba el idioma «#»",
      "@ utilizava a língua «#»",
    ],
  ],
  [
    /^(Instrument|Instrumento|Strumento)$/,
    [
      "@ ist für «#» bekannt",
      "@ is known for «#»",
      "L’instrument associé à @ est «#»",
      "Lo strumento associato a @ è «#»",
      "El instrumento asociado a @ es «#»",
      "O instrumento associado a @ é «#»",
    ],
  ],
  [
    /^(Partei|Party|Parti|Partito|Partido)$/,
    [
      "@ gehörte der Partei «#» an",
      "@ belonged to the party «#»",
      "@ faisait partie du parti «#»",
      "@ faceva parte del partito «#»",
      "@ formaba parte del partido «#»",
      "@ fazia parte do partido «#»",
    ],
  ],
  [
    /^(Ausbildung|Education|Formation|Formazione|Formación|Formação)$/,
    [
      "Zu den Ausbildungsstätten von @ zählt «#»",
      "@ studied at «#»",
      "@ a étudié à «#»",
      "@ ha studiato presso «#»",
      "@ estudió en «#»",
      "@ estudou em «#»",
    ],
  ],
  [
    /^(Entwicklung|Development|Développement|Sviluppo|Desarrollo|Desenvolvimento)$/,
    [
      "# war an der Entwicklung von «@» beteiligt",
      "# helped develop «@»",
      "# a participé au développement de «@»",
      "# ha contribuito allo sviluppo di «@»",
      "# participó en el desarrollo de «@»",
      "# participou no desenvolvimento de «@»",
    ],
  ],
  [
    /^(Kontinent|Continent|Continente)$/,
    [
      "«@» liegt auf dem Kontinent #",
      "«@» lies on the continent of #",
      "«@» se situe sur le continent «#»",
      "«@» si trova nel continente «#»",
      "«@» se encuentra en el continente «#»",
      "«@» fica no continente «#»",
    ],
  ],
  [
    /^(Zutat|Ingredient|Ingrédient|Ingrediente)$/,
    [
      "Zu den Zutaten von «@» gehört «#»",
      "«#» is an ingredient of «@»",
      "«#» fait partie des ingrédients de «@»",
      "«#» è un ingrediente di «@»",
      "«#» es un ingrediente de «@»",
      "«#» é um ingrediente de «@»",
    ],
  ],
  [
    /^(Sammlung|Collection|Collezione|Colección|Coleção)$/,
    [
      "«@» gehört zur Sammlung «#»",
      "«@» belongs to the collection «#»",
      "«@» appartient à la collection «#»",
      "«@» appartiene alla collezione «#»",
      "«@» pertenece a la colección «#»",
      "«@» pertence à coleção «#»",
    ],
  ],
  [
    /^(Namensgeber|Namesake|Éponyme|Eponimo|Epónimo)$/,
    [
      "«@» ist nach «#» benannt",
      "«@» is named after «#»",
      "«@» doit son nom à «#»",
      "«@» prende il nome da «#»",
      "«@» debe su nombre a «#»",
      "«@» deve o seu nome a «#»",
    ],
  ],
  [
    /^(Börse|Stock exchange|Bourse|Borsa|Bolsa)$/,
    [
      "Aktien von «@» wurden an der Börse «#» gehandelt",
      "Shares of «@» traded on «#»",
      "Les actions de «@» étaient cotées sur «#»",
      "Le azioni di «@» erano quotate su «#»",
      "Las acciones de «@» cotizaban en «#»",
      "As ações de «@» eram negociadas em «#»",
    ],
  ],
  [
    /^(Auszeichnung|Award|Prix|Premio|Prémio)$/,
    [
      "@ erhielt die Auszeichnung «#»",
      "@ received the award «#»",
      "@ a reçu la distinction «#»",
      "@ ha ricevuto il riconoscimento «#»",
      "@ recibió el galardón «#»",
      "@ recebeu o prémio «#»",
    ],
  ],
  [
    /^(Arbeitgeber|Employer|Employeur|Datore di lavoro|Empleador|Empregador)$/,
    [
      "@ arbeitete bei «#»",
      "@ worked for «#»",
      "@ a travaillé pour «#»",
      "@ ha lavorato per «#»",
      "@ trabajó para «#»",
      "@ trabalhou para «#»",
    ],
  ],
  [
    /^(Branche|Industry|Secteur|Settore|Sector|Setor)$/,
    [
      "«@» ist in der Branche «#» tätig",
      "«@» operates in the «#» industry",
      "«@» opère dans le secteur «#»",
      "«@» opera nel settore «#»",
      "«@» opera en el sector «#»",
      "«@» opera no setor «#»",
    ],
  ],
  [
    /^(Design|Conception|Diseño)$/,
    [
      "# wirkte am Design von «@» mit",
      "# contributed to the design of «@»",
      "# a contribué à la conception de «@»",
      "# ha contribuito al design di «@»",
      "# participó en el diseño de «@»",
      "# participou no design de «@»",
    ],
  ],
  [
    /^(Land|Country|Pays|Paese|País)$/,
    [
      "«@» wird # zugeordnet",
      "«@» is associated with #",
      "«@» est associé à #",
      "«@» è associato a #",
      "«@» se asocia con #",
      "«@» está associado a #",
    ],
  ],
  [
    /^(Gründung|Founded|Fondation|Fondazione|Fundación|Fundação)$/,
    [
      "«@» wurde # gegründet",
      "«@» was founded in #",
      "La fondation de «@» remonte à #",
      "La fondazione di «@» risale al #",
      "«@» se fundó en #",
      "A fundação de «@» data de #",
    ],
  ],
  [
    /^(Hauptsitz|Headquarters|Siège|Sede)$/,
    [
      "Der Hauptsitz von «@» liegt in #",
      "«@» has its headquarters in #",
      "Le siège de «@» se trouve à #",
      "La sede di «@» si trova a #",
      "La sede de «@» está en #",
      "A sede de «@» fica em #",
    ],
  ],
  [
    /^(Veröffentlichung|Publication|Pubblicazione|Publicación|Publicação)$/,
    [
      "«@» erschien #",
      "«@» was released in #",
      "«@» est sorti en #",
      "«@» è uscito nel #",
      "«@» se publicó en #",
      "«@» teve lançamento em #",
    ],
  ],
  [
    /^(Fachgebiet|Field|Discipline|Disciplina|Área)$/,
    [
      "@ war auf dem Gebiet «#» tätig",
      "@ worked in the field of #",
      "@ a travaillé dans le domaine «#»",
      "@ ha lavorato nel campo «#»",
      "@ trabajó en el campo de «#»",
      "@ trabalhou na área de «#»",
    ],
  ],
  [
    /^(Sternbild|Constellation|Costellazione|Constelación|Constelação)$/,
    [
      "@ liegt im Sternbild #",
      "@ lies in the constellation #",
      "@ se trouve dans la constellation «#»",
      "@ si trova nella costellazione «#»",
      "@ está en la constelación «#»",
      "@ fica na constelação «#»",
    ],
  ],
  [
    /^(Herkunft|Ursprung|Origin|Origine|Origen|Origem)$/,
    [
      "«@» stammt aus #",
      "«@» originated in #",
      "«@» est originaire de #",
      "«@» proviene da #",
      "«@» procede de #",
      "«@» tem origem em #",
    ],
  ],
  [
    /^(Geburtsort|Birthplace|Lieu de naissance|Luogo di nascita|Lugar de nacimiento|Local de nascimento)$/,
    [
      "@ wurde in # geboren",
      "@ was born in #",
      "Le lieu de naissance de @ est #",
      "Il luogo di nascita di @ è #",
      "@ nació en #",
      "@ nasceu em #",
    ],
  ],
  [
    /^(Urheberschaft|Author|Creator|Auteur|Création|Autore|Creazione|Autoría|Autoria)$/,
    [
      "«@» ist ein Werk von #",
      "«@» is a work by #",
      "«@» est une œuvre de #",
      "«@» è un’opera di #",
      "«@» es una obra de #",
      "«@» é uma obra de #",
    ],
  ],
  [
    /^(Regie|Direction|Réalisation|Regia|Dirección|Realização)$/,
    [
      "Bei «@» führte # Regie",
      "# directed «@»",
      "# a réalisé «@»",
      "La regia di «@» è di #",
      "# dirigió «@»",
      "# realizou «@»",
    ],
  ],
  [
    /^(Kamera|Cinematography|Photographie|Fotografia|Fotografía)$/,
    [
      "# war bei «@» für die Kamera verantwortlich",
      "«@» credits # for cinematography",
      "# a assuré la photographie de «@»",
      "La fotografia di «@» è di #",
      "# se encargó de la fotografía de «@»",
      "# foi responsável pela fotografia de «@»",
    ],
  ],
  [
    /^(Musik|Music|Musique|Musica|Música)$/,
    [
      "Die Musik zu «@» stammt von #",
      "The music for «@» is by #",
      "La musique de «@» est de #",
      "La musica di «@» è di #",
      "La música de «@» es de #",
      "A música de «@» é de #",
    ],
  ],
  [
    /^(Genre|Genere|Género)$/,
    [
      "«@» gehört zum Genre «#»",
      "«@» belongs to the genre «#»",
      "«@» relève du genre «#»",
      "«@» appartiene al genere «#»",
      "«@» pertenece al género «#»",
      "«@» pertence ao género «#»",
    ],
  ],
  [
    /^(Hauptstadt|Capital|Capitale)$/,
    [
      "# ist die Hauptstadt von @",
      "# is the capital of @",
      "# est la capitale de «@»",
      "# è la capitale di «@»",
      "# es la capital de @",
      "# é a capital de «@»",
    ],
  ],
  [
    /^(Vater|Father|Père|Padre|Pai)$/,
    [
      "# gilt als Vater von @",
      "# is identified as the father of @",
      "# est présenté comme le père de @",
      "# è indicato come padre di @",
      "# figura como padre de @",
      "# é apontado como pai de @",
    ],
  ],
  [
    /^(Chemische Formel|Chemical formula|Formule chimique|Formula chimica|Fórmula química)$/,
    [
      "Die chemische Formel von @ lautet #",
      "The chemical formula for @ is #",
      "La formule chimique de «@» est #",
      "La formula chimica di «@» è #",
      "La fórmula química de «@» es #",
      "A fórmula química de «@» é #",
    ],
  ],
  [
    /^(Heimstätte|Home venue|Stade|Stadio|Estadio|Estádio)$/,
    [
      "@ trägt Heimspiele im Stadion «#» aus",
      "@ plays home games at #",
      "@ joue à domicile au stade «#»",
      "@ gioca in casa allo stadio «#»",
      "@ juega en casa en «#»",
      "@ joga em casa no estádio «#»",
    ],
  ],
  [
    /^(Zentralkörper|Parent body|Corps central|Corpo centrale|Cuerpo central|Corpo central)$/,
    [
      "@ umkreist #",
      "@ orbits #",
      "@ orbite autour de #",
      "@ orbita intorno a #",
      "@ orbita alrededor de #",
      "@ orbita em torno de #",
    ],
  ],
];

function end(text: string) {
  const clean = text.trim().replace(/\.{2,}$/u, ".");
  return /[.!?…]$/u.test(clean) ? clean : clean + ".";
}

export function briefExplanation(
  raw: string,
  solution: string,
  language: Locale,
  question: string,
) {
  const source = raw.trim();
  if (!source) return "";
  const copy = (words: Copy) => words[position[language]];
  const sentence = (words: Copy, ...values: string[]) =>
    end(
      copy(words).replace(/\$(\d)/g, (_, n: string) => values[Number(n)] ?? ""),
    );
  // Only the released equation supplies operands. Require the complete
  // distributive expansion, both partial products and the released answer.
  // The bounds keep every calculation exact and the explanation short.
  if (/^\d+ × \d+ = \d+ × \(/u.test(source)) {
    const factors = source.match(
      /^([1-9]\d{0,2}) × ([1-9]\d{0,2}) = \1 × \(([1-9]\d{0,2}) \+ ([1-9]\d{0,2})\) = /u,
    );
    if (!factors) return source;
    const a = Number(factors[1]);
    const b = Number(factors[2]);
    const left = Number(factors[3]);
    const right = Number(factors[4]);
    const x = a * left;
    const y = a * right;
    const total = a * b;
    if (
      left + right !== b ||
      solution !== String(total) ||
      source !== factors[0] + `${x} + ${y} = ${total}.`
    )
      return source;
    return sentence(
      [
        "Zerlege $0 in $1 + $2 und multipliziere beide Teile mit $3. $4",
        "Split $0 into $1 + $2 and multiply both parts by $3. $4",
        "Décompose $0 en $1 + $2 et multiplie chaque partie par $3. $4",
        "Scomponi $0 in $1 + $2 e moltiplica entrambe le parti per $3. $4",
        "Descompón $0 en $1 + $2 y multiplica ambas partes por $3. $4",
        "Decompõe $0 em $1 + $2 e multiplica as duas partes por $3. $4",
      ],
      String(b),
      String(left),
      String(right),
      String(a),
      `${a} × ${left} = ${x}, ${a} × ${right} = ${y}, ${x} + ${y} = ${total}`,
    );
  }
  const gold = source.match(
    /^(?:Olympische Goldmedaille|Olympic gold|Medalla de oro olímpica|Médaille d’or olympique|Medaglia d’oro olimpica|Medalha de ouro olímpica) — (.+)$/u,
  );
  if (gold && gold[1]!.startsWith(solution + " ("))
    return sentence(
      [
        "Olympisches Gold ging an $0",
        "Olympic gold went to $0",
        "La médaille d’or olympique a été attribuée à $0",
        "La medaglia d’oro olimpica è andata a $0",
        "La medalla de oro olímpica fue para $0",
        "A medalha de ouro olímpica foi para $0",
      ],
      gold[1]!,
    );
  const beats = source.match(
    /^(?:Takte mit zwei Lichtern|Beats with two lights|Pulsos con dos luces|Temps avec deux lampes|Tempi con due luci|Tempos com duas luzes) · ([\d, ]+)\./u,
  );
  if (beats)
    return sentence(
      [
        "Genau zwei Lichter leuchten gleichzeitig bei den Taktnummern $0",
        "Exactly two lights are on together at beat numbers $0",
        "Exactement deux lampes sont allumées aux temps $0",
        "Si accendono esattamente due luci ai tempi $0",
        "Coinciden exactamente dos luces en los pulsos $0",
        "Acendem-se exatamente duas luzes nos tempos $0",
      ],
      beats[1]!,
    );
  const blocks = source.match(
    /^(?:Neue Höchstwerte an den Stellen|New maximum at positions|Nuevo máximo en las posiciones|Nouveau maximum aux positions|Nuovo massimo alle posizioni|Novo máximo nas posições) ([\d, ]+)\./u,
  );
  if (blocks)
    return sentence(
      [
        "Nur die Klötze an den Positionen $0 überragen alle davorstehenden Klötze",
        "Only blocks at positions $0 are taller than all blocks in front of them",
        "Seuls les blocs aux positions $0 dépassent tous les blocs précédents",
        "Solo i blocchi nelle posizioni $0 superano tutti quelli precedenti",
        "Solo los bloques en las posiciones $0 superan en altura a todos los anteriores",
        "Só os blocos nas posições $0 são mais altos do que todos os anteriores",
      ],
      blocks[1]!,
    );
  const cited = source.match(/«([^»]+)».*«([^»]+)»/u);
  if (cited && cited[2] === solution && question.includes(cited[1]!)) {
    const subject = cited[1]!;
    if (
      /Schriftsystem|writing system|système d’écriture|sistema (?:de escritura|di scrittura|de escrita)/iu.test(
        question,
      )
    )
      return sentence(
        [
          "«$0» wird im Schriftsystem «$1» geschrieben",
          "«$0» is written using the $1 writing system",
          "«$0» utilise le système d’écriture «$1»",
          "«$0» usa il sistema di scrittura «$1»",
          "«$0» utiliza el sistema de escritura «$1»",
          "«$0» utiliza o sistema de escrita «$1»",
        ],
        subject,
        solution,
      );
    if (
      /Programmiersprache|programming language|programmation|programación|programmazione|programação/iu.test(
        question,
      )
    )
      return sentence(
        [
          "Bei der Entwicklung von «$0» kam $1 zum Einsatz",
          "$1 was used to develop «$0»",
          "Le développement de «$0» a fait appel à $1",
          "Per sviluppare «$0» è stato usato $1",
          "En el desarrollo de «$0» se usó $1",
          "O desenvolvimento de «$0» utilizou $1",
        ],
        subject,
        solution,
      );
    if (/Werk oder|work or|œuvre ou|opera o|obra o/iu.test(question))
      return sentence(
        [
          "$0 ist für «$1» bekannt",
          "$0 is known for «$1»",
          "«$1» a fait connaître $0",
          "$0 è noto per «$1»",
          "«$1» dio a conocer a $0",
          "«$1» deu notoriedade a $0",
        ],
        subject,
        solution,
      );
    if (/Material|matériau|matière/iu.test(question))
      return sentence(
        [
          "Für «$0» wird «$1» verwendet",
          "«$1» is used to make «$0»",
          "«$1» entre dans la fabrication de «$0»",
          "Per «$0» si usa «$1»",
          "Para elaborar «$0» se utiliza «$1»",
          "Na produção de «$0» utiliza-se «$1»",
        ],
        subject,
        solution,
      );
  }
  const flag = source.match(
    /^(?:Flagge von|Flag of|Drapeau de|Bandiera di|Bandera de|Bandeira de) (.+?) · /u,
  );
  if (flag && solution.includes(" · "))
    return sentence(
      [
        "Die Flagge von «$0» zeigt die Farben $1",
        "The flag of $0 uses the colours $1",
        "Le drapeau de «$0» comporte ces couleurs ($1)",
        "La bandiera di «$0» ha questi colori ($1)",
        "La bandera de «$0» tiene estos colores ($1)",
        "A bandeira de «$0» tem estas cores ($1)",
      ],
      flag[1]!,
      solution.replaceAll(" · ", ", "),
    );
  const history = source
    .split(" → ")
    .map((item) => item.match(/^(\d{3,4}) · (.+)$/u));
  if (history.length === 4 && history.every((item) => item !== null)) {
    const place = history.findIndex((item) => item[2] === solution);
    if (place >= 0)
      return sentence(
        [
          "«$0» liegt mit dem Jahr $1 an Position $2 der Zeitfolge ($3)",
          "The year $1 places «$0» at position $2 in chronological order ($3)",
          "L’année $1 place «$0» en position $2 dans la chronologie ($3)",
          "L’anno $1 colloca «$0» in posizione $2 nella cronologia ($3)",
          "El año $1 sitúa «$0» en la posición $2 de la cronología ($3)",
          "O ano $1 coloca «$0» na posição $2 da cronologia ($3)",
        ],
        solution,
        history[place]![1]!,
        String(place + 1),
        history.map((item) => item[1]).join(" → "),
      );
  }
  const mirror = source.match(/ · ([bdpq]+) → ([bdpq]+)\.$/u);
  if (mirror && mirror[2] === solution)
    return sentence(
      [
        "Liest du $0 rückwärts und spiegelst jeden Buchstaben, erhältst du $1",
        "Reading $0 backwards and mirroring each letter gives $1",
        "En lisant $0 à l’envers et en inversant chaque lettre, on obtient $1",
        "Leggendo $0 al contrario e riflettendo ogni lettera si ottiene $1",
        "Al leer $0 al revés y reflejar cada letra se obtiene $1",
        "Lendo $0 ao contrário e espelhando cada letra obtém-se $1",
      ],
      Array.from(mirror[1]!).reverse().join(""),
      solution,
    );
  const genus = source.match(/ · ([A-Z][a-z]+)\. ([A-Z][a-z]+ [a-z]+)\.$/u);
  if (genus && genus[1] === solution && genus[2]!.startsWith(solution + " "))
    return sentence(
      [
        "Bei «$0» gibt das erste Wort «$1» die Gattung an",
        "The first word in «$0» identifies the genus $1",
        "Le premier mot de «$0» indique le genre $1",
        "La prima parola di «$0» indica il genere $1",
        "La primera palabra de «$0» indica el género $1",
        "A primeira palavra de «$0» indica o género $1",
      ],
      genus[2]!,
      solution,
    );
  const family = source.match(/ → .+ → .+ — (.+) → (.+) → (.+)\.$/u);
  if (family && family[3] === solution)
    return sentence(
      [
        "«$0» gehört zur Gattung $1 und damit zur Familie $2",
        "«$0» belongs to the genus $1 in the family $2",
        "«$0» appartient au genre $1 de la famille des $2",
        "«$0» appartiene al genere $1 della famiglia $2",
        "«$0» pertenece al género $1 de la familia $2",
        "«$0» pertence ao género $1 da família $2",
      ],
      family[1]!,
      family[2]!,
      solution,
    );
  const mother = source.match(
    /^(?:Mutter|mother|mère|madre|mãe) → .+ — (.+) → (.+)\.$/u,
  );
  if (mother)
    return sentence(
      [
        "In der Sage gilt $0 als Mutter von $1",
        "In the myth, $0 is the mother of $1",
        "Dans le mythe, $0 est la mère de $1",
        "Nel mito $0 è la madre di $1",
        "En el mito, $0 es la madre de $1",
        "No mito, $0 é a mãe de $1",
      ],
      mother[1]!,
      mother[2]!,
    );
  const name = source.match(
    /^(?:Namensherkunft|Origin of the name|Origine du nom|Origine del nome|Origen del nombre|Origem do nome) — (.+) → (.+)\.$/u,
  );
  if (name)
    return sentence(
      [
        "Der Name «$1» geht auf «$0» zurück",
        "The name «$1» comes from «$0»",
        "Le nom «$1» vient de «$0»",
        "Il nome «$1» deriva da «$0»",
        "El nombre «$1» procede de «$0»",
        "O nome «$1» vem de «$0»",
      ],
      name[1]!,
      name[2]!,
    );
  const award = source.match(/^.+ \((20[0-9]{2})\) — (.+)\.$/u);
  if (award && question.includes(" — ") && award[2]!.includes(solution))
    return sentence(
      [
        "Die Auszeichnung «$0» ging an $1",
        "The award «$0» went to $1",
        "La distinction «$0» a été décernée à $1",
        "Il premio «$0» è stato assegnato a $1",
        "El premio «$0» se concedió a $1",
        "O prémio «$0» foi atribuído a $1",
      ],
      question.split(" — ")[0]!,
      award[2]!,
    );
  const counts = source
    .split(" → ")[0]!
    .split(" · ")
    .map((item) => item.match(/^(\p{L}+) = (\d+)$/u));
  if (
    counts.length === 4 &&
    counts.every((item) => item !== null) &&
    source.endsWith(" → " + solution + ".")
  ) {
    const largest = counts.find((item) => item[1] === solution);
    if (
      largest &&
      counts.every((item) => Number(item[2]) <= Number(largest[2]))
    )
      return sentence(
        [
          "Mit insgesamt $1 Einheiten hat «$0» den grössten Anteil",
          "With $1 units in total, «$0» has the largest share",
          "Avec $1 unités au total, «$0» représente la plus grande part",
          "Con $1 unità in totale, «$0» ha la quota maggiore",
          "Con $1 unidades en total, «$0» tiene la mayor proporción",
          "Com $1 unidades no total, «$0» tem a maior proporção",
        ],
        solution,
        largest[2]!,
      );
  }
  const population = source.match(/^(.+?) · (\d{4}-\d\d-\d\d)\s*:\s*(.+?) ≈/u);
  if (population)
    return sentence(
      [
        "Am $1 lag die Einwohnerzahl von «$0» bei $2, gerundet also bei $3",
        "On $1 the population of «$0» was $2, which rounds to $3",
        "Le $1, «$0» comptait $2 habitants, soit environ $3",
        "Il $1 «$0» aveva $2 abitanti, circa $3",
        "El $1, «$0» tenía $2 habitantes, unos $3",
        "Em $1, «$0» tinha $2 habitantes, cerca de $3",
      ],
      population[1]!,
      population[2]!,
      population[3]!,
      solution,
    );
  const animal = source.match(/^(.+?) · ([^·]+) · ([\d.,]+ [^·≈]+) ≈/u);
  if (animal && question.includes("Amniote"))
    return sentence(
      [
        "Die Studie Amniote (2015) nennt für $0 ($1) einen Wert von $2",
        "Amniote (2015) reports a value of $2 for $0 ($1)",
        "Amniote (2015) donne une valeur de $2 pour $0 ($1)",
        "Amniote (2015) riporta un valore di $2 per $0 ($1)",
        "Amniote (2015) registra un valor de $2 para $0 ($1)",
        "Amniote (2015) indica o valor de $2 para $0 ($1)",
      ],
      animal[1]!,
      animal[2]!,
      animal[3]!,
    );
  const birth = source.match(/^(.+) · (\d{4}) \(([^)]+)\)/u);
  if (
    birth &&
    /geboren|born|naissance|né|nat[oa]|nasc|naci|nació/iu.test(question)
  )
    return sentence(
      [
        "$0 wurde $1 geboren ($2)",
        "$0 was born in $1 ($2)",
        "La naissance de $0 remonte à $1 ($2)",
        "La nascita di $0 risale al $1 ($2)",
        "$0 nació en $1 ($2)",
        "$0 nasceu em $1 ($2)",
      ],
      birth[1]!,
      birth[2]!,
      birth[3]!,
    );
  const lang = source.match(/^(.+? \([a-z]{3}\)) → (.+)$/u);
  if (lang)
    return sentence(
      [
        "$0 gehört zur Sprachgruppe «$1»",
        "$0 belongs to the «$1» language group",
        "$0 appartient au groupe linguistique «$1»",
        "$0 appartiene al gruppo linguistico «$1»",
        "$0 pertenece al grupo lingüístico «$1»",
        "$0 pertence ao grupo linguístico «$1»",
      ],
      lang[1]!,
      solution,
    );
  const article = source.match(
    / · ((?:der|die|das) .+? \/ (?:der|die|das) .+?)\.$/u,
  );
  if (article)
    return sentence(
      [
        "Im Nominativ Singular heissen die Formen «$0»",
        "The nominative singular forms are «$0»",
        "Au nominatif singulier, les formes sont «$0»",
        "Al nominativo singolare le forme sono «$0»",
        "En nominativo singular las formas son «$0»",
        "No nominativo singular as formas são «$0»",
      ],
      article[1]!,
    );
  if (/^\d = [A-Z]{2} · /u.test(source))
    return sentence(
      [
        "Liest man die Spalten in der vorgegebenen Reihenfolge, ergeben die Paare $0 die Folge «$1»",
        "Reading the columns in order joins the pairs $0 into «$1»",
        "En lisant les colonnes dans l’ordre, les paires $0 donnent «$1»",
        "Leggendo le colonne in ordine, le coppie $0 danno «$1»",
        "Al leer las columnas en orden, los pares $0 dan «$1»",
        "Lendo as colunas na ordem indicada, os pares $0 dão «$1»",
      ],
      source.match(/[A-Z]{2}(?= · | → )/gu)?.join(" + ") ?? "",
      solution,
    );
  if (/^\p{L} \(1\) · /u.test(source))
    return sentence(
      [
        "Liest man jeden Buchstaben nur beim ersten Auftreten, bleibt «$0»",
        "Keeping only the first occurrence of each letter gives «$0»",
        "En gardant seulement la première occurrence de chaque lettre, on obtient «$0»",
        "Tenendo solo la prima occorrenza di ogni lettera si ottiene «$0»",
        "Al conservar solo la primera aparición de cada letra se obtiene «$0»",
        "Mantendo apenas a primeira ocorrência de cada letra, obtém-se «$0»",
      ],
      solution,
    );
  const code = source.match(/^(\.[a-z]{2}) — (.+?)\. /u);
  if (code)
    return sentence(
      [
        "Die Endung $0 ist die Länderdomain für $1",
        "The suffix $0 is the country-code domain for $1",
        "Le suffixe $0 est le domaine national de «$1»",
        "Il suffisso $0 è il dominio nazionale di «$1»",
        "El sufijo $0 es el dominio territorial de «$1»",
        "O sufixo $0 é o domínio territorial de «$1»",
      ],
      code[1]!,
      code[2]!,
    );
  if (/^(?:A = ).+ml\/min .+ → [A-D]/u.test(source))
    return sentence(
      [
        "Herzfrequenz mal Schlagvolumen ergibt das Herzzeitvolumen, das bei $0 am höchsten ist",
        "Heart rate times stroke volume gives cardiac output, which is highest in $0",
        "La fréquence cardiaque multipliée par le volume d’éjection donne le débit maximal en $0",
        "Il prodotto tra frequenza cardiaca e gittata sistolica è massimo in $0",
        "La frecuencia cardíaca por el volumen sistólico da el gasto cardíaco máximo en $0",
        "O produto da frequência cardíaca pelo volume sistólico é máximo em $0",
      ],
      solution,
    );
  if (question.includes("1-NN") && /→ [A-D]/u.test(source))
    return sentence(
      [
        "$0 hat die kleinste Summe der absoluten Koordinatendifferenzen",
        "$0 has the smallest sum of absolute coordinate differences",
        "$0 donne la plus petite somme des écarts absolus entre coordonnées",
        "$0 ha la somma minima delle differenze assolute tra coordinate",
        "$0 tiene la menor suma de diferencias absolutas entre coordenadas",
        "$0 tem a menor soma das diferenças absolutas entre coordenadas",
      ],
      solution,
    );
  if (/ · [01],\d,\d,\d \/ /u.test(source))
    return copy([
      "Für jedes freie Feld addierst du die Wege von oben und von links, bis du das Ziel erreichst.",
      "At each open cell, add the paths arriving from above and from the left until you reach the destination.",
      "À chaque case libre, additionne les chemins venant du haut et de la gauche jusqu’à l’arrivée.",
      "In ogni casella libera somma i percorsi da sopra e da sinistra fino alla meta.",
      "En cada casilla libre suma los caminos que llegan desde arriba y desde la izquierda hasta la meta.",
      "Em cada casa livre, soma os caminhos que chegam de cima e da esquerda até ao destino.",
    ]);
  const anatomy = source.match(
    /^(.+?) (→|=) (.+?) · (?:TA98|Terminologia Anatomica)/u,
  );
  if (anatomy)
    return sentence(
      anatomy[2] === "→"
        ? [
            "«$0» ist anatomisch ein Teil von «$1»",
            "«$0» is anatomically part of «$1»",
            "«$0» fait partie de «$1»",
            "«$0» fa parte di «$1»",
            "«$0» forma parte de «$1»",
            "«$0» faz parte de «$1»",
          ]
        : [
            "«$0» und «$1» bezeichnen dieselbe anatomische Struktur",
            "«$0» and «$1» refer to the same anatomical structure",
            "«$0» et «$1» désignent la même structure anatomique",
            "«$0» e «$1» indicano la stessa struttura anatomica",
            "«$0» y «$1» designan la misma estructura anatómica",
            "«$0» e «$1» designam a mesma estrutura anatómica",
          ],
      anatomy[1]!,
      anatomy[3]!,
    );
  if (/ · [A-E] → [A-E] → [A-E] → [A-E] → [A-E]/u.test(source))
    return sentence(
      [
        "Nur die Reihenfolge $0 erfüllt alle Hinweise",
        "Only the order $0 satisfies all clues",
        "Seul l’ordre $0 respecte tous les indices",
        "Solo l’ordine $0 rispetta tutti gli indizi",
        "Solo el orden $0 cumple todas las pistas",
        "Só a ordem $0 respeita todas as pistas",
      ],
      source.split(" · ")[1]!.replace(/\.$/u, ""),
    );
  if (/\. [\p{L} ]{2,15} \d+\.$/u.test(source) && source.includes(", "))
    return end(source.split(". ")[0]!);
  const pattern = source.match(/^[□■]+ → ([□■]+) → ([□■]+)\.?$/u);
  if (pattern && pattern[2] === solution) {
    const middle = pattern[1]!;
    const steps = question.match(/[□■]+\.\s+(.+?), (.+?)\. /u);
    if (steps)
      return sentence(
        [
          "Nach Schritt eins ($0) steht $1, nach Schritt zwei ($2) steht $3",
          "$0 to get $1, $2 to get $3",
          "$0 pour obtenir $1, $2 pour obtenir $3",
          "$0 per ottenere $1, $2 per ottenere $3",
          "$0 para obtener $1, $2 para obtener $3",
          "$0 para obter $1, $2 para obter $3",
        ],
        steps[1]!.replace(/^Erst /u, ""),
        middle,
        steps[2]!.replace(/^dann /u, ""),
        solution,
      );
    return copy([
      `Nach dem ersten Schritt entsteht ${middle}, nach dem zweiten ${solution}.`,
      `The first step gives ${middle} and the second gives ${solution}.`,
      `La première étape donne ${middle} et la seconde ${solution}.`,
      `Il primo passaggio dà ${middle} e il secondo ${solution}.`,
      `El primer paso da ${middle} y el segundo da ${solution}.`,
      `O primeiro passo dá ${middle} e o segundo dá ${solution}.`,
    ]);
  }
  if (
    / · [□■]+\.?$/u.test(source) &&
    /[□■]{8,}/u.test(solution) &&
    question.match(/[□■]{8,}/gu)?.length === 2
  ) {
    const positions = Array.from(solution).flatMap((cell, i) =>
      cell === "□" ? [i + 1] : [],
    );
    if (!positions.length)
      return copy([
        "An jeder Stelle blockiert mindestens eine Maske das Licht.",
        "At every position at least one mask blocks the light.",
        "À chaque position, au moins un masque bloque la lumière.",
        "In ogni posizione almeno una maschera blocca la luce.",
        "En cada posición al menos una máscara bloquea la luz.",
        "Em cada posição pelo menos uma máscara bloqueia a luz.",
      ]);
    return sentence(
      [
        "Licht fällt nur durch die Felder, die bei beiden Masken leer sind (von links gezählt $0)",
        "Light passes only where both masks are clear (positions from the left $0)",
        "La lumière ne passe que par les cases transparentes des deux masques (depuis la gauche $0)",
        "La luce passa solo nelle caselle vuote di entrambe le maschere (da sinistra $0)",
        "La luz solo pasa por las casillas vacías en ambas máscaras (desde la izquierda $0)",
        "A luz só passa nas casas vazias nas duas máscaras (a partir da esquerda $0)",
      ],
      positions.join(", "),
    );
  }
  const [subject, detail] = source.split(" · ");
  if (subject && detail && source.split(" · ").length === 2) {
    const fact = detail.match(/^([\p{L} ]{2,32})\s*:\s*(.+)$/u);
    if (fact && fact[2]!.startsWith(solution) && solution.length > 0) {
      const key = fact[1]!.trim();
      const extra = fact[2]!
        .slice(solution.length)
        .replace(/^[.\s]+|[.\s]+$/gu, "");
      if (!extra || /^[\p{L} ]+\s*:/u.test(extra)) {
        const template = relations.find(([matcher]) => matcher.test(key));
        const text = template
          ? copy(template[1]).replace(/[@#]/g, (mark) =>
              mark === "@" ? subject : solution,
            )
          : copy([
              `Für «${subject}» ist «${solution}» als ${key} angegeben`,
              `The entry for «${subject}» lists «${solution}» under “${key}”`,
              `Pour «${subject}», la rubrique «${key}» indique «${solution}»`,
              `Per «${subject}» la voce «${key}» riporta «${solution}»`,
              `En «${subject}», el campo «${key}» indica «${solution}»`,
              `Em «${subject}», o campo «${key}» indica «${solution}»`,
            ]);
        return end(
          extra && text.length + extra.length < 170
            ? text + " (" + extra.replace(/\s*:\s*/u, " · ") + ")"
            : text,
        );
      }
    }
    if (
      /^(Pro Reihe|By row|Par rang|Per riga|Por fila|Treffer pro Gruppe|Hits per group|Résultats par groupe|Risultati per gruppo|Aciertos por grupo|Ocorrências por grupo)$/u.test(
        subject,
      )
    ) {
      return end(
        copy([
          "Die einzelnen Anzahlen ergeben zusammen ",
          "Adding the individual counts gives ",
          "En additionnant les quantités, on obtient ",
          "Sommando le quantità si ottiene ",
          "Al sumar las cantidades se obtiene ",
          "A soma das quantidades dá ",
        ]) + detail,
      );
    }
    if (
      /^(Gemeinsame Seiten|Shared sides|Côtés communs|Lati in comune|Lados comunes|Lados comuns)$/u.test(
        subject,
      )
    ) {
      const formula = detail.split(". ").at(-1)!;
      return end(
        copy(
          formula.includes("×")
            ? [
                "Jede gemeinsame Seite verringert den Umfang um zwei Einheiten",
                "Each shared edge reduces the perimeter by two units",
                "Chaque côté commun réduit le périmètre de deux unités",
                "Ogni lato comune riduce il perimetro di due unità",
                "Cada lado compartido reduce el perímetro en dos unidades",
                "Cada lado comum reduz o perímetro em duas unidades",
              ]
            : [
                "Waagrechte und senkrechte Paare zählen je einmal",
                "Each horizontal or vertical pair counts once",
                "Chaque paire horizontale ou verticale compte une fois",
                "Ogni coppia orizzontale o verticale conta una volta",
                "Cada par horizontal o vertical cuenta una vez",
                "Cada par horizontal ou vertical conta uma vez",
              ],
        ) +
          " (" +
          formula.replace(/\.$/u, "") +
          ")",
      );
    }
  }

  const time = source.match(/max\((\d+),\s*(\d+)\) = (\d+) min/u);
  if (time)
    return copy([
      `Bei gleichzeitigem Start bestimmt die längere der beiden Zeiten (${time[1]} und ${time[2]} Minuten) die Gesamtdauer.`,
      `Both start together, so the longer of the two times (${time[1]} and ${time[2]} minutes) determines when both finish.`,
      `Les deux tâches commencent ensemble, donc la plus longue des deux durées (${time[1]} et ${time[2]} minutes) fixe la durée totale.`,
      `Le due attività iniziano insieme, quindi conta il tempo più lungo tra ${time[1]} e ${time[2]} minuti.`,
      `Las dos tareas empiezan a la vez, por lo que cuenta el mayor de los dos tiempos (${time[1]} y ${time[2]} minutos).`,
      `As duas tarefas começam ao mesmo tempo, por isso conta a maior das duas durações (${time[1]} e ${time[2]} minutos).`,
    ]);
  if (source.startsWith("◆ = ") && source.includes(" → ")) {
    const verification = source.split(" · ").at(-1);
    return end(
      copy([
        `Mit ${solution} an beiden Stellen stimmt die Gleichung (${verification})`,
        `Using ${solution} in both places makes the equation true (${verification})`,
        `En remplaçant les deux losanges par ${solution}, on vérifie l’égalité (${verification})`,
        `Sostituendo entrambi i rombi con ${solution} si verifica l’uguaglianza (${verification})`,
        `Con ${solution} en ambos lugares se cumple la igualdad (${verification})`,
        `Com ${solution} nos dois lugares, a igualdade é verdadeira (${verification})`,
      ]).replace(/\.\)$/u, ")"),
    );
  }
  const quoted = cited;
  if (quoted && question.includes("4217") && quoted[2] === solution) {
    return end(
      copy([
        "Der ISO-4217-Code für",
        "The ISO 4217 code for",
        "Le code ISO 4217 de",
        "Il codice ISO 4217 per",
        "El código ISO 4217 de",
        "O código ISO 4217 de",
      ]) +
        " «" +
        quoted[1] +
        "» " +
        copy(["lautet", "is", "est", "è", "es", "é"]) +
        " " +
        solution,
    );
  }
  const calc = source.replace(/\.$/u, "");
  if (
    /^[\d(−]/u.test(calc) &&
    calc.includes("=") &&
    !/[\p{L}]{3,}/u.test(calc)
  ) {
    return end(
      copy([
        "Der Rechenweg ergibt ",
        "Evaluating the expression gives ",
        "Le calcul donne ",
        "Il calcolo dà ",
        "El cálculo da ",
        "O cálculo dá ",
      ]) + calc,
    );
  }

  // German ordinals before a capitalized noun can be mistaken for a
  // sentence boundary by Intl.Segmenter. Keep the original punctuation.
  if (typeof Intl.Segmenter !== "function") return end(source);
  const segmenter = new Intl.Segmenter(language, { granularity: "sentence" });
  const parts: string[] = [];
  for (const { segment } of segmenter.segment(source)) {
    const previous = parts.at(-1);
    if (
      previous &&
      language === "de" &&
      /\d{1,2}\.$/u.test(previous) &&
      /^(?:Jahr(?:hundert|tausend)|Platz|Rang|Position|Stelle|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)/u.test(
        segment,
      )
    ) {
      parts[parts.length - 1] += " " + segment.trim();
    } else parts.push(segment.trim());
  }
  const first = parts[0] ?? source;
  // A title can end in a question mark. A calculation can end in a
  // stand-alone fraction. In either case keep the released reasoning.
  const summarize = (fragment: string) => {
    const words = (s: string) =>
      s
        .normalize("NFC")
        .toLowerCase()
        .replace(/[\p{P}\s]+/gu, "");
    return end(
      parts.length > 1 && solution && words(fragment) === words(solution)
        ? source
        : fragment,
    );
  };
  if (
    (first.includes("(") && !first.includes(")")) ||
    /^.{1,4}\.$/u.test(first)
  )
    return end(source);
  if (
    parts.length > 1 &&
    solution &&
    !first.includes(solution) &&
    parts[1]!.length > 20
  ) {
    const relevant = parts.find((part) => part.includes(solution));
    if (relevant) return summarize(relevant);
  }
  return summarize(first);
}
