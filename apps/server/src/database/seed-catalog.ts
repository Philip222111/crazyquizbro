import type { Difficulty } from "@prisma/client";

type MultipleChoice = [
  text: string,
  correct: string,
  distractorA: string,
  distractorB: string,
  explanation: string,
];
type Truth = [text: string, correct: boolean, explanation: string];
type CategorySeed = {
  slug: string;
  name: string;
  icon: string;
  color: string;
  children: [string, string, string];
  reference?: [string, string];
  questions: [MultipleChoice, Truth, MultipleChoice, Truth, MultipleChoice];
};

export function slugify(name: string) {
  return name
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const difficulties: readonly [
  Difficulty,
  Difficulty,
  Difficulty,
  Difficulty,
  Difficulty,
] = ["EASY", "MEDIUM", "MEDIUM", "HARD", "EXPERT"];

// Original fixture questions. Not editorially vetted; a category reference is only
// attached when it directly supports the first question.
export const catalog: readonly CategorySeed[] = [
  {
    slug: "geografie",
    name: "Geografie",
    icon: "globe",
    color: "#4CAF99",
    children: ["Länder", "Städte", "Flaggen"],
    reference: [
      "National Capital Authority – History of the National Capital",
      "https://www.nca.gov.au/history-national-capital",
    ],
    questions: [
      [
        "Wie heisst die Hauptstadt Australiens?",
        "Canberra",
        "Sydney",
        "Melbourne",
        "Canberra ist die Bundeshauptstadt Australiens.",
      ],
      [
        "Reykjavík liegt in Island.",
        true,
        "Reykjavík ist die Hauptstadt Islands.",
      ],
      [
        "Welches Motiv zeigt die Flagge Kanadas?",
        "Ahornblatt",
        "Sonne",
        "Kreuz",
        "In der Mitte der Flagge steht ein rotes Ahornblatt.",
      ],
      [
        "Der Äquator verläuft durch Ecuador.",
        true,
        "Ecuador liegt beiderseits des Äquators.",
      ],
      [
        "Welcher Staat grenzt sowohl an das Schwarze Meer als auch an das Kaspische Meer?",
        "Russland",
        "Rumänien",
        "Armenien",
        "Russland hat Küsten an beiden Meeren.",
      ],
    ],
  },
  {
    slug: "geschichte",
    name: "Geschichte",
    icon: "scroll",
    color: "#C59061",
    children: ["Antike", "Mittelalter", "Schweizer Geschichte"],
    questions: [
      [
        "Welche Stadt wurde beim Vesuvausbruch im Jahr 79 verschüttet?",
        "Pompeji",
        "Athen",
        "Karthago",
        "Asche und Bims begruben Pompeji.",
      ],
      [
        "Die Magna Carta wurde 1215 besiegelt.",
        true,
        "Die erste Fassung stammt aus dem Jahr 1215.",
      ],
      [
        "Wann erhielt die moderne Schweiz ihre erste Bundesverfassung?",
        "1848",
        "1815",
        "1874",
        "1848 entstand der Schweizer Bundesstaat; 1874 folgte eine Totalrevision.",
      ],
      [
        "Die Herrschaft Karls des Grossen begann nach der Krönung Ottos I. zum Kaiser.",
        false,
        "Karl wurde im Jahr 800 zum Kaiser gekrönt, Otto I. im Jahr 962.",
      ],
      [
        "Welcher Reformator prägte Zürich in den 1520er-Jahren?",
        "Huldrych Zwingli",
        "Johannes Calvin",
        "Philipp Melanchthon",
        "Zwingli predigte am Zürcher Grossmünster.",
      ],
    ],
  },
  {
    slug: "wissenschaft",
    name: "Wissenschaft",
    icon: "flask",
    color: "#59B3D3",
    children: ["Physik", "Chemie", "Biologie"],
    questions: [
      [
        "Welche Einheit misst elektrische Spannung?",
        "Volt",
        "Ampere",
        "Watt",
        "Spannung wird in Volt angegeben.",
      ],
      [
        "Das Elementsymbol Fe bezeichnet Eisen.",
        true,
        "Fe kommt vom lateinischen ferrum.",
      ],
      [
        "Welche Organellen betreiben in Pflanzenzellen Photosynthese?",
        "Chloroplasten",
        "Ribosomen",
        "Lysosomen",
        "Chloroplasten enthalten unter anderem Chlorophyll.",
      ],
      [
        "Ein Neutron trägt eine positive elektrische Gesamtladung.",
        false,
        "Das Neutron ist insgesamt elektrisch neutral.",
      ],
      [
        "Wie viele Protonen hat ein Stickstoffkern?",
        "7",
        "6",
        "8",
        "Die Ordnungszahl von Stickstoff ist 7.",
      ],
    ],
  },
  {
    slug: "mathematik",
    name: "Mathematik",
    icon: "sigma",
    color: "#B39CE6",
    children: ["Arithmetik", "Geometrie", "Wahrscheinlichkeit"],
    questions: [
      [
        "Was ergibt 9 mal 7?",
        "63",
        "56",
        "72",
        "Neun Gruppen mit je sieben Elementen ergeben 63.",
      ],
      [
        "Jedes Quadrat ist ein Rechteck.",
        true,
        "Ein Quadrat hat vier rechte Winkel; gleiche Seiten widersprechen der Rechteckdefinition nicht.",
      ],
      [
        "Wie gross ist die Chance auf eine Sechs bei einem fairen Würfelwurf?",
        "1/6",
        "1/3",
        "1/2",
        "Nur eines der sechs gleich wahrscheinlichen Ergebnisse ist die Sechs.",
      ],
      [
        "Die Zahl 1 ist eine Primzahl.",
        false,
        "Eine Primzahl hat genau zwei positive Teiler. Die 1 hat nur einen.",
      ],
      [
        "Wie viele Diagonalen hat ein konvexes Sechseck?",
        "9",
        "6",
        "12",
        "Von den 15 Paaren aus sechs Ecken bilden 6 eine Seite.",
      ],
    ],
  },
  {
    slug: "sport",
    name: "Sport",
    icon: "trophy",
    color: "#EE886B",
    children: ["Fussball", "Tennis", "Leichtathletik"],
    questions: [
      [
        "Wie viele Spieler hat ein Fussballteam regulär beim Anpfiff auf dem Feld?",
        "11",
        "9",
        "12",
        "Die elf Spieler schliessen den Torhüter ein.",
      ],
      [
        "Im Tennis bedeutet „Love“ null Punkte.",
        true,
        "Ein Spielstand von Love–15 bedeutet null zu fünfzehn.",
      ],
      [
        "Wie lang ist ein Marathon?",
        "42,195 km",
        "40 km",
        "50 km",
        "Die offizielle Marathondistanz beträgt 42,195 Kilometer.",
      ],
      [
        "Die Abseitsregel des Fussballs gilt auch beim direkten Empfang eines Einwurfs.",
        false,
        "Direkt nach einem Einwurf liegt kein Abseitsvergehen vor.",
      ],
      [
        "Welche Disziplin beendet den olympischen Zehnkampf?",
        "1500 Meter",
        "400 Meter",
        "Speerwurf",
        "Der Zehnkampf endet mit dem Lauf über 1500 Meter.",
      ],
    ],
  },
  {
    slug: "film-serien",
    name: "Film & Serien",
    icon: "film",
    color: "#DF92B4",
    children: ["Filmgeschichte", "Serienformate", "Filmtechnik"],
    questions: [
      [
        "Wer führte bei „Jurassic Park“ (1993) Regie?",
        "Steven Spielberg",
        "James Cameron",
        "Ridley Scott",
        "Steven Spielberg inszenierte den Kinofilm.",
      ],
      [
        "Eine Pilotfolge kann dazu dienen, das Konzept einer Serie vorzustellen.",
        true,
        "Piloten stellen Figuren und Format vor und können einer Serienbestellung vorausgehen.",
      ],
      [
        "Welche Technik nimmt Figuren Bild für Bild auf?",
        "Stop-Motion",
        "Zeitlupe",
        "Dolly-Zoom",
        "Bei Stop-Motion werden die Figuren zwischen Einzelaufnahmen bewegt.",
      ],
      [
        "Stummfilme wurden grundsätzlich ohne Musik vorgeführt.",
        false,
        "Viele Vorführungen hatten Musikbegleitung, etwa durch ein Klavier.",
      ],
      [
        "Wie heisst ein sichtbarer Schnitt zwischen fast identischen Bildausschnitten, der einen Zeitsprung erzeugt?",
        "Jump Cut",
        "Match Cut",
        "Überblendung",
        "Ein Jump Cut überspringt Zeit innerhalb einer visuell ähnlichen Einstellung.",
      ],
    ],
  },
  {
    slug: "musik",
    name: "Musik",
    icon: "music",
    color: "#DE8CDB",
    children: ["Instrumente", "Musiktheorie", "Klassik"],
    questions: [
      [
        "Wie viele Saiten hat eine gewöhnliche Violine?",
        "4",
        "5",
        "6",
        "Die Standardsaiten sind G, D, A und E.",
      ],
      [
        "Eine Oktave entspricht dem Frequenzverhältnis 2:1.",
        true,
        "Der höhere Ton hat die doppelte Grundfrequenz.",
      ],
      [
        "Wer komponierte die Oper „Die Zauberflöte“?",
        "Wolfgang Amadeus Mozart",
        "Ludwig van Beethoven",
        "Joseph Haydn",
        "Mozart komponierte die Musik zu Schikaneders Libretto.",
      ],
      [
        "Eine Oboe benutzt ein einfaches Rohrblatt wie eine Klarinette.",
        false,
        "Die Oboe verwendet ein Doppelrohrblatt.",
      ],
      [
        "Welche Tonart ist die parallele Molltonart zu Es-Dur?",
        "c-Moll",
        "es-Moll",
        "g-Moll",
        "Beide Tonarten teilen dieselben drei Vorzeichen.",
      ],
    ],
  },
  {
    slug: "technologie",
    name: "Technologie",
    icon: "chip",
    color: "#6EAEF0",
    children: ["Informatik", "Künstliche Intelligenz", "Internet"],
    reference: [
      "NIST – Binary Digit",
      "https://csrc.nist.gov/glossary/term/bit",
    ],
    questions: [
      [
        "Welche zwei Ziffern nutzt das Binärsystem?",
        "0 und 1",
        "1 und 2",
        "0 und 2",
        "Eine Binärziffer kann jeweils den Wert 0 oder 1 haben.",
      ],
      [
        "Beim überwachten Lernen können beschriftete Beispiele zum Training dienen.",
        true,
        "Die Zielwerte der Trainingsbeispiele dienen als Lernsignal.",
      ],
      [
        "Welches System löst Internet-Domainnamen auf?",
        "DNS",
        "SMTP",
        "USB",
        "DNS kann Namen unter anderem IP-Adressen zuordnen.",
      ],
      [
        "Mehrfaches Anwenden von Base64 ersetzt eine Verschlüsselung.",
        false,
        "Base64 ist eine reversible Kodierung ohne geheimen Schlüssel.",
      ],
      [
        "Welche Datenstruktur arbeitet nach FIFO?",
        "Warteschlange",
        "Stack",
        "Menge",
        "Eine Warteschlange entnimmt zuerst das älteste Element.",
      ],
    ],
  },
  {
    slug: "weltraum",
    name: "Weltraum",
    icon: "planet",
    color: "#8DA0EF",
    children: ["Planeten", "Astronomie", "Raumfahrt"],
    reference: [
      "NASA – Jupiter Facts",
      "https://science.nasa.gov/jupiter/jupiter-facts/",
    ],
    questions: [
      [
        "Welcher Planet ist der grösste im Sonnensystem?",
        "Jupiter",
        "Saturn",
        "Neptun",
        "Jupiter hat den grössten Durchmesser und die grösste Masse der Planeten.",
      ],
      [
        "Ein Lichtjahr ist eine Entfernungseinheit.",
        true,
        "Es ist die Strecke, die Licht im Vakuum in einem Jahr zurücklegt.",
      ],
      [
        "Welche Mission landete 1969 erstmals Menschen auf dem Mond?",
        "Apollo 11",
        "Apollo 8",
        "Gemini 4",
        "Die Mondlandefähre von Apollo 11 setzte 1969 auf.",
      ],
      ["Die Sonne ist ein Planet.", false, "Die Sonne ist ein Stern."],
      [
        "Welche Galileische Mondwelt ist die innerste?",
        "Io",
        "Europa",
        "Kallisto",
        "Io kreist von den vier Galileischen Monden am nächsten an Jupiter.",
      ],
    ],
  },
  {
    slug: "natur-tiere",
    name: "Natur & Tiere",
    icon: "leaf",
    color: "#79B972",
    children: ["Säugetiere", "Vögel", "Ökosysteme"],
    questions: [
      [
        "Welches dieser Tiere ist ein Säugetier?",
        "Delfin",
        "Hai",
        "Pinguin",
        "Delfine atmen Luft und säugen ihre Jungen.",
      ],
      [
        "Strausse können nicht fliegen.",
        true,
        "Strausse sind grosse, flugunfähige Laufvögel.",
      ],
      [
        "Welche Beziehung nützt beiden beteiligten Arten?",
        "Mutualismus",
        "Parasitismus",
        "Konkurrenz",
        "Beim Mutualismus profitieren beide Partner.",
      ],
      [
        "Alle Fledermäuse trinken Blut.",
        false,
        "Nur wenige Arten ernähren sich davon; viele fressen etwa Insekten oder Früchte.",
      ],
      [
        "Welches tierische Polysaccharid ist ein Hauptbestandteil des Aussenskeletts vieler Gliederfüsser?",
        "Chitin",
        "Glykogen",
        "Cellulose",
        "Chitin ist ein Strukturpolysaccharid der Cuticula.",
      ],
    ],
  },
  {
    slug: "literatur",
    name: "Literatur",
    icon: "book",
    color: "#D8A57D",
    children: ["Romane", "Lyrik", "Drama"],
    questions: [
      [
        "Wer schrieb „Der Prozess“?",
        "Franz Kafka",
        "Thomas Mann",
        "Bertolt Brecht",
        "Der Roman wurde nach Kafkas Tod veröffentlicht.",
      ],
      [
        "Ein klassisches Sonett hat vierzehn Verse.",
        true,
        "Das Sonett besteht traditionell aus vierzehn Versen.",
      ],
      [
        "Welches Stück schrieb Friedrich Schiller?",
        "Wilhelm Tell",
        "Nathan der Weise",
        "Faust I",
        "„Wilhelm Tell“ ist Schillers Bühnenstück.",
      ],
      [
        "Ein lyrisches Ich ist zwingend mit dem Autor identisch.",
        false,
        "Es ist eine Sprecherinstanz und kann fiktiv sein.",
      ],
      [
        "Welches Werk erschien 1605 erstmals in einem ersten Teil?",
        "Don Quijote",
        "Gullivers Reisen",
        "Robinson Crusoe",
        "Der erste Teil von Cervantes’ Roman erschien 1605.",
      ],
    ],
  },
  {
    slug: "sprachen",
    name: "Sprachen",
    icon: "language",
    color: "#CFAC61",
    children: ["Wortschatz", "Grammatik", "Sprachfamilien"],
    questions: [
      [
        "Was bedeutet „merci“ auf Deutsch?",
        "Danke",
        "Bitte",
        "Guten Morgen",
        "Das französische „merci“ drückt Dank aus.",
      ],
      [
        "Im Deutschen gibt es einen Dativ.",
        true,
        "Der Dativ ist einer der vier deutschen Fälle.",
      ],
      [
        "Zu welcher Sprachfamilie gehört Finnisch?",
        "Uralisch",
        "Romanisch",
        "Slawisch",
        "Finnisch gehört zum ostseefinnischen Zweig der uralischen Familie.",
      ],
      [
        "Ein Homophon muss dieselbe Schreibweise haben.",
        false,
        "Homophone klingen gleich; die Schreibung kann verschieden sein.",
      ],
      [
        "Welche dieser Sprachen gilt als Sprachisolat?",
        "Baskisch",
        "Isländisch",
        "Litauisch",
        "Für Baskisch ist keine genealogische Verwandtschaft mit anderen Sprachen nachgewiesen.",
      ],
    ],
  },
  {
    slug: "gaming",
    name: "Gaming",
    icon: "controller",
    color: "#8C7EF5",
    children: ["Genres", "Spielmechaniken", "Gaming-Geschichte"],
    questions: [
      [
        "Wofür steht RPG als Genreabkürzung?",
        "Role-playing game",
        "Rapid puzzle game",
        "Racing platform game",
        "RPG ist die englische Abkürzung für Rollenspiel.",
      ],
      [
        "Eine Abklingzeit kann begrenzen, wie oft eine Fähigkeit benutzt wird.",
        true,
        "Eine Fähigkeit ist während ihrer Abklingzeit nicht erneut einsetzbar.",
      ],
      [
        "Auf welcher Plattform erschien „Super Mario 64“ ursprünglich?",
        "Nintendo 64",
        "GameCube",
        "Game Boy Advance",
        "Der Titel erschien ursprünglich für Nintendo 64.",
      ],
      [
        "Kooperative Spiele setzen immer gegeneinander antretende Teams voraus.",
        false,
        "Kooperation beschreibt Zusammenarbeit und erfordert keine gegnerische Spielergruppe.",
      ],
      [
        "Wofür steht RNG in technischen Diskussionen über Spiele?",
        "Random number generator",
        "Realtime network gateway",
        "Ranked normal game",
        "Der Zufallszahlengenerator liefert die Zufallswerte für Spielereignisse.",
      ],
    ],
  },
  {
    slug: "wirtschaft",
    name: "Wirtschaft",
    icon: "chart",
    color: "#65B59B",
    children: ["Märkte", "Makroökonomie", "Unternehmen"],
    questions: [
      [
        "Was bedeutet Inflation im üblichen makroökonomischen Sinn?",
        "Anstieg des allgemeinen Preisniveaus",
        "Anstieg eines einzelnen Preises",
        "Rückgang der Geldmenge",
        "Inflation beschreibt einen breit gemessenen Preisanstieg.",
      ],
      [
        "Bruttoinlandsprodukt und Bruttonationaleinkommen sind identische Konzepte.",
        false,
        "Das eine folgt dem Inlandskonzept, das andere dem Einkommenskonzept der Gebietsansässigen.",
      ],
      [
        "Was ist Umsatz im einfachen Verkaufsgeschäft?",
        "Erlös aus Verkäufen",
        "Gewinn nach Kosten",
        "Wert aller Schulden",
        "Der Umsatz erfasst Verkaufserlöse, nicht den nach Kosten verbleibenden Gewinn.",
      ],
      [
        "Ein Monopol hat definitionsgemäss mehrere Anbieter desselben Angebots.",
        false,
        "Ein Angebotsmonopol hat nur einen Anbieter im betrachteten Markt.",
      ],
      [
        "Welcher Begriff beschreibt den Wert der besten verworfenen Alternative?",
        "Opportunitätskosten",
        "Fixkosten",
        "Versunkene Kosten",
        "Opportunitätskosten sind der entgangene Nutzen der besten Alternative.",
      ],
    ],
  },
  {
    slug: "politik",
    name: "Politik",
    icon: "columns",
    color: "#D0A27E",
    children: [
      "Staatsformen",
      "Schweizer Institutionen",
      "Internationale Organisationen",
    ],
    reference: [
      "Schweizer Parlament – Nationalrat",
      "https://www.parlament.ch/de/organe/nationalrat",
    ],
    questions: [
      [
        "Welcher Rat bildet mit dem Ständerat die Schweizer Bundesversammlung?",
        "Nationalrat",
        "Bundesrat",
        "Regierungsrat",
        "Die Bundesversammlung besteht aus Nationalrat und Ständerat.",
      ],
      [
        "Die Schweiz ist ein Bundesstaat.",
        true,
        "Bund und Kantone teilen sich staatliche Zuständigkeiten.",
      ],
      [
        "Welche Organisation hat einen Sicherheitsrat mit fünf ständigen Mitgliedern?",
        "Vereinte Nationen",
        "Welthandelsorganisation",
        "Europarat",
        "Der Sicherheitsrat ist ein Hauptorgan der Vereinten Nationen.",
      ],
      [
        "In einer repräsentativen Demokratie treffen Bürger zwingend jede einzelne Entscheidung direkt.",
        false,
        "Gewählte Vertreter treffen in der Regel politische Entscheidungen.",
      ],
      [
        "Welcher EU-Vertrag trat 2009 in Kraft?",
        "Vertrag von Lissabon",
        "Vertrag von Maastricht",
        "Vertrag von Rom",
        "Der Lissabonner Vertrag trat am 1. Dezember 2009 in Kraft.",
      ],
    ],
  },
  {
    slug: "psychologie",
    name: "Psychologie",
    icon: "brain",
    color: "#DC94A5",
    children: ["Wahrnehmung", "Lernen", "Sozialpsychologie"],
    questions: [
      [
        "Wie heisst die bevorzugte Suche nach Belegen für die eigene Überzeugung?",
        "Bestätigungsfehler",
        "Placeboeffekt",
        "Halo-Effekt",
        "Der Bestätigungsfehler bevorzugt Informationen, die zur eigenen Sicht passen.",
      ],
      [
        "Beim klassischen Konditionieren können Reize miteinander verknüpft werden.",
        true,
        "Ein zuvor neutraler Reiz kann nach einer Kopplung eine gelernte Reaktion auslösen.",
      ],
      [
        "Welcher Begriff beschreibt Anpassung an eine Gruppennorm?",
        "Konformität",
        "Habituation",
        "Priming",
        "Konformität bezeichnet Anpassung an Erwartungen oder Verhalten einer Gruppe.",
      ],
      [
        "Korrelation zwischen zwei Messwerten belegt automatisch einen Kausalzusammenhang.",
        false,
        "Ein Zusammenhang allein belegt keine Ursache.",
      ],
      [
        "Wie heisst die Abnahme einer Reaktion auf einen wiederholten folgenlosen Reiz?",
        "Habituation",
        "Sensitivierung",
        "Generalisierung",
        "Bei Habituation nimmt eine Reaktion durch Wiederholung ab.",
      ],
    ],
  },
  {
    slug: "essen-trinken",
    name: "Essen & Trinken",
    icon: "cup",
    color: "#E39B68",
    children: ["Zutaten", "Kochtechniken", "Getränke"],
    questions: [
      [
        "Welche Hülsenfrucht bildet meist die Grundlage von Hummus?",
        "Kichererbse",
        "Kidneybohne",
        "Erbse",
        "Hummus besteht traditionell vor allem aus Kichererbsen und Tahini.",
      ],
      [
        "Blanchieren ist oft ein kurzes Erhitzen mit anschliessendem Abkühlen.",
        true,
        "Gemüse kann kurz in kochendes Wasser und danach in Eiswasser gegeben werden.",
      ],
      [
        "Aus welcher Pflanze stammt klassischer Grüntee?",
        "Camellia sinensis",
        "Pfefferminze",
        "Hibiskus",
        "Grüntee wird aus Blättern der Teepflanze gewonnen.",
      ],
      [
        "Kakao enthält natürlicherweise Theobromin.",
        true,
        "Theobromin ist ein natürlicher Bestandteil der Kakaobohne.",
      ],
      [
        "Welche Reaktion erzeugt Röstaromen aus Aminoverbindungen und reduzierenden Zuckern?",
        "Maillard-Reaktion",
        "Milchsäuregärung",
        "Verseifung",
        "Die Maillard-Reaktion trägt zur Bräunung beim Backen und Braten bei.",
      ],
    ],
  },
  {
    slug: "kunst-kultur",
    name: "Kunst & Kultur",
    icon: "palette",
    color: "#E39CA4",
    children: ["Malerei", "Architektur", "Museen"],
    questions: [
      [
        "Wer malte die „Mona Lisa“?",
        "Leonardo da Vinci",
        "Michelangelo",
        "Raffael",
        "Das Gemälde ist ein Werk Leonardo da Vincis.",
      ],
      [
        "Spitzbögen sind ein typisches Architekturmerkmal der Gotik.",
        true,
        "Spitzbögen kommen häufig in gotischen Bauwerken vor.",
      ],
      [
        "In welcher Stadt liegt der Louvre?",
        "Paris",
        "Rom",
        "Madrid",
        "Der Louvre liegt in Paris.",
      ],
      [
        "Ein Fresko wird traditionell auf frischen, noch feuchten Putz gemalt.",
        true,
        "Beim Buon Fresco verbinden sich die Farben mit dem feuchten Kalkputz.",
      ],
      [
        "Wer gründete 1919 das Staatliche Bauhaus?",
        "Walter Gropius",
        "Le Corbusier",
        "Ludwig Mies van der Rohe",
        "Gropius gründete das Bauhaus in Weimar.",
      ],
    ],
  },
  {
    slug: "medizin",
    name: "Medizin",
    icon: "cross",
    color: "#EB7991",
    children: ["Anatomie", "Physiologie", "Medizingeschichte"],
    questions: [
      [
        "Welches Organ pumpt Blut durch den Kreislauf?",
        "Herz",
        "Leber",
        "Milz",
        "Das Herz erzeugt den Blutfluss durch rhythmische Kontraktionen.",
      ],
      [
        "Rote Blutkörperchen enthalten Hämoglobin.",
        true,
        "Hämoglobin ist der sauerstoffbindende Farbstoff roter Blutkörperchen.",
      ],
      [
        "Welcher Forscher beschrieb 1928 die antibakterielle Wirkung eines Penicillium-Schimmels?",
        "Alexander Fleming",
        "Louis Pasteur",
        "Robert Koch",
        "Fleming beobachtete eine bakterienhemmende Zone um den Schimmel.",
      ],
      [
        "Die menschliche Luftröhre heisst fachsprachlich Ösophagus.",
        false,
        "Ösophagus ist die Speiseröhre; die Luftröhre heisst Trachea.",
      ],
      [
        "Welche Herzklappe liegt zwischen linkem Vorhof und linker Kammer?",
        "Mitralklappe",
        "Trikuspidalklappe",
        "Pulmonalklappe",
        "Die Mitralklappe ist die linke Vorhof-Kammer-Klappe.",
      ],
    ],
  },
  {
    slug: "logik-raetsel",
    name: "Logik & Rätsel",
    icon: "puzzle",
    color: "#91ABD1",
    children: ["Zahlenrätsel", "Schlussfolgern", "Muster"],
    questions: [
      [
        "Welche Zahl folgt bei fortgesetzter Verdopplung auf 2, 4, 8 und 16?",
        "32",
        "24",
        "30",
        "Jedes Glied ist das Doppelte des vorherigen.",
      ],
      [
        "Aus „Alle A sind B“ folgt zwingend „Alle B sind A“.",
        false,
        "B kann auch Elemente enthalten, die nicht in A liegen.",
      ],
      [
        "Welche Form folgt bei Wiederholung von Kreis, Quadrat, Dreieck auf ein Dreieck?",
        "Kreis",
        "Quadrat",
        "Dreieck",
        "Nach drei Formen beginnt der Zyklus erneut.",
      ],
      [
        "Die Negation von „Alle Lichter brennen“ lautet logisch „Mindestens ein Licht brennt nicht“.",
        true,
        "Die Negation eines Allsatzes liefert einen existenziellen Gegenfall.",
      ],
      [
        "Welche kleinste positive Zahl lässt beim Teilen durch 3 Rest 2 und durch 5 Rest 4?",
        "14",
        "9",
        "19",
        "14 erfüllt beide Bedingungen; 4 und 9 erfüllen nur die zweite.",
      ],
    ],
  },
  {
    slug: "aktualitaet",
    name: "Aktualität",
    icon: "news",
    color: "#76C2C2",
    children: [
      "Medienkompetenz",
      "Ereignisse der 2020er",
      "Daten & Nachrichten",
    ],
    reference: [
      "UNESCO – Media and Information Literacy",
      "https://www.unesco.org/en/media-information-literacy",
    ],
    questions: [
      [
        "Was ist vor dem Teilen einer überraschenden Meldung sinnvoll?",
        "Quelle und Datum prüfen",
        "Nur die Überschrift lesen",
        "Auf die Anzahl Likes vertrauen",
        "Quelle und Datum helfen, Herkunft und Kontext der Aussage zu prüfen.",
      ],
      [
        "Die Olympischen Sommerspiele Tokio 2020 fanden 2021 statt.",
        true,
        "Die Spiele wurden auf 2021 verschoben, behielten aber ihren Namen.",
      ],
      [
        "Was ist eine Primärquelle für die Resultate einer amtlichen Wahl?",
        "Amtliche Ergebnisdaten",
        "Anonymer Kommentar",
        "Wahlwerbung",
        "Die veröffentlichten Ergebnisse der zuständigen Behörde sind eine unmittelbare Quelle.",
      ],
      [
        "Ein im Jahr 2020 veröffentlichtes Foto beweist, dass es auch 2020 aufgenommen wurde.",
        false,
        "Ein Veröffentlichungsdatum ist kein Beleg für den Aufnahmezeitpunkt.",
      ],
      [
        "Welches Infrarot-Weltraumteleskop startete im Dezember 2021?",
        "James-Webb-Weltraumteleskop",
        "Hubble-Weltraumteleskop",
        "Kepler-Weltraumteleskop",
        "Webb wurde am 25. Dezember 2021 gestartet.",
      ],
    ],
  },
  {
    slug: "handwerk",
    name: "Handwerk",
    icon: "hammer",
    color: "#CB9C76",
    children: ["Holzbearbeitung", "Metallbearbeitung", "Textil"],
    questions: [
      [
        "Mit welchem Werkzeug werden Holzfasern spanend geglättet?",
        "Hobel",
        "Zange",
        "Meterstab",
        "Ein Hobel trägt dünne Späne von der Holzoberfläche ab.",
      ],
      [
        "Beim Löten wird üblicherweise das Lot geschmolzen, nicht der Grundwerkstoff.",
        true,
        "Beim Löten verbindet das geschmolzene Lot die Werkstücke.",
      ],
      [
        "Wie heissen beim Weben die längs gespannten Fäden?",
        "Kette",
        "Schuss",
        "Saum",
        "Die Querfäden werden als Schuss durch die Kette geführt.",
      ],
      [
        "Ein Senker kann einen Schraubenkopf bündig versenken helfen.",
        true,
        "Die passende Senkung schafft Platz für die Kopfform.",
      ],
      [
        "Welche Bezeichnung steht bei Schleifpapier normalerweise für die feinere Körnung?",
        "P220",
        "P80",
        "P40",
        "Eine höhere P-Kennzahl bedeutet in diesem Bereich kleinere Schleifkörner.",
      ],
    ],
  },
  {
    slug: "kuriositaeten",
    name: "Kuriositäten",
    icon: "spark",
    color: "#D7C37A",
    children: ["Tierrekorde", "Alltagsphänomene", "Sprachkuriositäten"],
    questions: [
      [
        "Welche Form hat der Kot von Wombats typischerweise?",
        "Würfelartig",
        "Kugelförmig",
        "Scheibenförmig",
        "Die charakteristische Form entsteht durch Unterschiede in der Elastizität des Darms.",
      ],
      [
        "Bei gleichem Material und gleicher Temperatur kann eine Metallfläche kälter wirken als Holz.",
        true,
        "Metall leitet Wärme rascher von der Haut ab als Holz.",
      ],
      [
        "Wie heisst ein Wort wie „Anna“, das rückwärts gleich gelesen wird?",
        "Palindrom",
        "Anagramm",
        "Akronym",
        "Ein Palindrom bleibt bei Umkehr gleich, wenn die Grossschreibung ignoriert wird.",
      ],
      [
        "Im Vakuum ist die Fallbeschleunigung einer Feder kleiner als die eines Steins am selben Ort.",
        false,
        "Ohne Luftwiderstand fallen beide gleich beschleunigt.",
      ],
      [
        "Welche dieser Zahlen wird mit genau fünf römischen Zeichen geschrieben?",
        "18",
        "8",
        "24",
        "18 wird XVIII geschrieben; VIII und XXIV haben beide vier Zeichen.",
      ],
    ],
  },
  {
    slug: "mystery",
    name: "Mystery",
    icon: "moon",
    color: "#AA91CB",
    children: ["Legenden", "Rätselhafte Manuskripte", "Optische Täuschungen"],
    reference: [
      "Platons Timaios und Kritias",
      "Timaios 24e–25d; Kritias 113c–121c",
    ],
    questions: [
      [
        "In wessen Dialogen erscheint die Atlantis-Erzählung?",
        "Platon",
        "Aristoteles",
        "Herodot",
        "Platon beschreibt Atlantis im Timaios und im Kritias.",
      ],
      [
        "Das Voynich-Manuskript ist nach einem Buchhändler benannt.",
        true,
        "Der gebräuchliche Name bezieht sich auf Wilfrid Voynich.",
      ],
      [
        "Wie heisst das Erkennen scheinbarer Gesichter in Wolken oder Gegenständen?",
        "Pareidolie",
        "Synästhesie",
        "Echolokation",
        "Pareidolie lässt bedeutungsvolle Muster in mehrdeutigen Reizen erscheinen.",
      ],
      [
        "Eine Luftspiegelung setzt voraus, dass ein tatsächlicher See vor einem liegt.",
        false,
        "Lichtbrechung in Schichten unterschiedlicher Temperatur kann wie eine Wasserfläche aussehen.",
      ],
      [
        "Welche Bibliothek verwahrt das Voynich-Manuskript?",
        "Beinecke Rare Book & Manuscript Library",
        "Biblioteca Marciana",
        "British Library",
        "Das Manuskript wird als Beinecke MS 408 an der Yale University aufbewahrt.",
      ],
    ],
  },
];
