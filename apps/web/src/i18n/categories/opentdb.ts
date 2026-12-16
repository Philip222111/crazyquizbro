import type { Locale } from "@mindclash/shared";

const order = ["en", "de", "fr", "it", "es", "pt"] as const;
const names: Record<string, readonly [string, string, string, string, string, string]> = {
  "opentdb-9": ["General Knowledge", "Allgemeinwissen", "Culture générale", "Cultura generale", "Cultura general", "Cultura geral"],
  "opentdb-10": ["Books", "Bücher", "Livres", "Libri", "Libros", "Livros"],
  "opentdb-11": ["Film", "Kino", "Cinéma", "Cinema", "Cine", "Cinema"],
  "opentdb-12": ["Music", "Musikfragen", "Musique", "Musica", "Música", "Música"],
  "opentdb-13": ["Musicals & Theatre", "Musicals & Theater", "Comédies musicales et théâtre", "Musical e teatro", "Musicales y teatro", "Musicais e teatro"],
  "opentdb-14": ["Television", "Fernsehen", "Télévision", "Televisione", "Televisión", "Televisão"],
  "opentdb-15": ["Video Games", "Videospiele", "Jeux vidéo", "Videogiochi", "Videojuegos", "Videojogos"],
  "opentdb-16": ["Board Games", "Brettspiele", "Jeux de société", "Giochi da tavolo", "Juegos de mesa", "Jogos de tabuleiro"],
  "opentdb-17": ["Science & Nature", "Wissenschaft & Natur", "Sciences et nature", "Scienza e natura", "Ciencia y naturaleza", "Ciência e natureza"],
  "opentdb-18": ["Computers", "Computer", "Informatique", "Informatica", "Informática", "Informática"],
  "opentdb-19": ["Mathematics", "Mathematikfragen", "Mathématiques", "Matematica", "Matemáticas", "Matemática"],
  "opentdb-20": ["Mythology", "Mythologie", "Mythologie", "Mitologia", "Mitología", "Mitologia"],
  "opentdb-21": ["Sports", "Sportfragen", "Sports", "Sport", "Deportes", "Desporto"],
  "opentdb-22": ["Geography", "Geografiefragen", "Géographie", "Geografia", "Geografía", "Geografia"],
  "opentdb-23": ["History", "Geschichtsfragen", "Histoire", "Storia", "Historia", "História"],
  "opentdb-24": ["Politics", "Politikfragen", "Politique", "Politica", "Política", "Política"],
  "opentdb-25": ["Art", "Kunst", "Art", "Arte", "Arte", "Arte"],
  "opentdb-26": ["Celebrities", "Prominente", "Célébrités", "Celebrità", "Celebridades", "Celebridades"],
  "opentdb-27": ["Animals", "Tiere", "Animaux", "Animali", "Animales", "Animais"],
  "opentdb-28": ["Vehicles", "Fahrzeuge", "Véhicules", "Veicoli", "Vehículos", "Veículos"],
  "opentdb-29": ["Comics", "Comics", "Bandes dessinées", "Fumetti", "Cómics", "Banda desenhada"],
  "opentdb-30": ["Gadgets", "Gadgets", "Gadgets", "Gadget", "Dispositivos", "Dispositivos"],
  "opentdb-31": ["Anime & Manga", "Anime & Manga", "Anime et mangas", "Anime e manga", "Anime y manga", "Anime e manga"],
  "opentdb-32": ["Cartoons & Animation", "Zeichentrick & Animation", "Dessins animés et animation", "Cartoni animati e animazione", "Dibujos animados y animación", "Desenhos animados e animação"],
};

export function openTriviaCategory(slug: string, locale: Locale, fallback?: string) {
  const namesForSlug = Object.hasOwn(names, slug) ? names[slug] : undefined;
  if (fallback !== undefined && fallback !== namesForSlug?.[0]) return undefined;
  return namesForSlug?.[order.indexOf(locale)];
}
