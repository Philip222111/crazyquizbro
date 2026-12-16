import { type Locale, type PublicCategory } from "@mindclash/shared";
import en from "./en";
import de from "./de";
import fr from "./fr";
import it from "./it";
import es from "./es";
import pt from "./pt";
import { openTriviaCategory } from "./opentdb";

type Slug = keyof typeof de;
const names: Record<Locale, Record<Slug, string>> = { en, de, fr, it, es, pt };
function known(slug: string): slug is Slug {
  return Object.hasOwn(de, slug);
}

export function categoryName(slug: string, locale: Locale, fallback?: string) {
  const importedName = openTriviaCategory(slug, locale, fallback);
  if (importedName) return importedName;
  if (!known(slug) || (fallback !== undefined && fallback !== de[slug]))
    return fallback ?? slug;
  return names[locale][slug];
}

const descriptions: Record<Locale, readonly [string, string]> = {
  en: ["Knowledge area · @", "# in the knowledge area @"],
  de: ["Wissensgebiet: @", "# im Wissensgebiet @"],
  fr: ["Domaine de connaissances · @", "# dans le domaine «@»"],
  it: ["Area tematica · @", "# nell’area «@»"],
  es: ["Área de conocimiento · @", "# en el área «@»"],
  pt: ["Área de conhecimento · @", "# na área «@»"],
};

export function localizeCategory<T extends PublicCategory>(
  node: T,
  locale: Locale,
): T {
  const importedName = openTriviaCategory(node.slug, locale, node.name);
  if (importedName) return { ...node, name: importedName, description: "Open Trivia DB" };
  if (locale === "de" || !known(node.slug)) return node;
  const slug = node.slug;
  let parent: string = slug;
  if (node.parentId !== null) {
    do {
      const last = parent.lastIndexOf("-");
      if (last < 0) return node;
      parent = parent.slice(0, last);
    } while (!known(parent));
  }
  if (!known(parent)) return node;
  const name = categoryName(slug, locale, node.name);
  const template = node.parentId === null ? 0 : 1;
  const source = descriptions.de[template]
    .replace("@", de[parent])
    .replace("#", de[slug]);
  const description =
    node.description === source
      ? descriptions[locale][template]
          .replace("@", names[locale][parent])
          .replace("#", name)
      : node.description;
  return { ...node, name, description };
}
