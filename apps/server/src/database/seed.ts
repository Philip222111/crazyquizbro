import { PrismaClient, type QuestionType } from "@prisma/client";
import { catalog, difficulties } from "./seed-catalog.js";
import { QuestionService } from "./question.service.js";
import type { PrismaService } from "./prisma.service.js";

export function slugify(name: string) {
  return name
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function seedDevelopmentData(db: PrismaClient) {
  const questions = new QuestionService({ db } satisfies Pick<
    PrismaService,
    "db"
  >);
  for (const [sortOrder, entry] of catalog.entries()) {
    const parent = await db.category.upsert({
      where: { slug: entry.slug },
      update: {},
      create: {
        slug: entry.slug,
        name: entry.name,
        description: "Wissensgebiet: " + entry.name,
        iconRef: entry.icon,
        themeColor: entry.color,
        sortOrder,
      },
    });
    const children = [];
    for (const [position, name] of entry.children.entries()) {
      const slug = entry.slug + "-" + slugify(name);
      children.push(
        await db.category.upsert({
          where: { slug },
          update: {},
          create: {
            slug,
            name,
            description: name + " im Wissensgebiet " + entry.name,
            iconRef: entry.icon,
            themeColor: entry.color,
            parentId: parent.id,
            sortOrder: position,
          },
        }),
      );
    }
    for (const [index, row] of entry.questions.entries()) {
      const [text, correct, third] = row;
      let type: QuestionType;
      let explanation: string;
      let options;
      if (typeof correct === "boolean") {
        type = "TRUE_FALSE";
        explanation = third;
        options = [
          { text: "Wahr", isCorrect: correct },
          { text: "Falsch", isCorrect: !correct },
        ];
      } else {
        type = "MULTIPLE_CHOICE";
        explanation = row[4]!;
        options = [
          { text: correct, isCorrect: true },
          { text: third, isCorrect: false },
          { text: row[3]!, isCorrect: false },
        ];
        const offset = (sortOrder + index) % options.length;
        options = [...options.slice(offset), ...options.slice(0, offset)];
      }
      const source =
        index === 0 && entry.reference
          ? [{ name: entry.reference[0], reference: entry.reference[1] }]
          : undefined;
      await questions.createDraft(
        {
          categoryId: children[index % children.length]!.id,
          type,
          text,
          explanation,
          options,
          language: "de-CH",
          difficulty: difficulties[index]!,
          sources: source,
        },
        "dev-v1:" + entry.slug + ":" + (index + 1),
      );
    }
  }
}

async function main() {
  // The CLI entrypoint is intentionally restricted. Tests call the library with their isolated client.
  const { localDatabaseUrl } = await import("./database-url.js");
  if (process.env.NODE_ENV === "production")
    throw new Error("Development seed is disabled in production");
  const db = new PrismaClient({
    datasourceUrl: localDatabaseUrl(process.env.DATABASE_URL, "dev"),
  });
  try {
    await seedDevelopmentData(db);
    console.log(
      "Development catalog seeded (24 categories, 72 subcategories, 120 draft questions)",
    );
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[2] === "seed-development") {
  void main().catch(() => {
    console.error(
      "Development seed failed. Check the dedicated local URL, database availability and migrations.",
    );
    process.exitCode = 1;
  });
}
