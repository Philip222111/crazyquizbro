import en from "zod/v4/locales/en.js";
import de from "zod/v4/locales/de.js";
import fr from "zod/v4/locales/fr.js";
import it from "zod/v4/locales/it.js";
import es from "zod/v4/locales/es.js";
import pt from "zod/v4/locales/pt.js";
import { z } from "./schema-runtime.js";
import {
  asLocale,
  isLocale,
  supportedLocales,
  type Locale,
} from "./locales.js";

const booleanAnswers: Record<Locale, [string, string]> = {
  en: ["True", "False"],
  de: ["Wahr", "Falsch"],
  fr: ["Vrai", "Faux"],
  it: ["Vero", "Falso"],
  es: ["Verdadero", "Falso"],
  pt: ["Verdadeiro", "Falso"],
};
export function booleanAnswerLabels(language: string): [string, string] {
  return [...booleanAnswers[asLocale(language.toLowerCase().split("-")[0])]];
}

export const questionFormats = {
  MULTIPLE_CHOICE: ["Eine richtige Antwort", true],
  MULTIPLE_SELECT: ["Mehrere richtige Antworten", true],
  TRUE_FALSE: ["Wahr oder falsch", true],
  FREE_TEXT: ["Freitext", true],
  NUMBER: ["Zahl", true],
  ESTIMATE: ["Schätzung", true],
  ORDER: ["Reihenfolge", true],
  MATCHING: ["Zuordnung", true],
  CLOZE: ["Lückentext", true],
  TIMELINE: ["Zeitstrahl", true],
  IMAGE: ["Bilderkennung", false],
  AUDIO: ["Audioerkennung", false],
  MAP: ["Kartenfrage", false],
  HOTSPOT: ["Bild-Hotspot", false],
} as const;
export const questionDifficulties = [
  "EASY",
  "MEDIUM",
  "HARD",
  "EXPERT",
] as const;
export const editorialStatuses = [
  "DRAFT",
  "IN_REVIEW",
  "CHANGES_REQUESTED",
  "APPROVED",
  "PUBLISHED",
  "REJECTED",
  "ARCHIVED",
] as const;
export type EditorialStatus = (typeof editorialStatuses)[number];
export type QuestionFormat = keyof typeof questionFormats;
export const formatSchema = z.enum(
  Object.keys(questionFormats) as [QuestionFormat, ...QuestionFormat[]],
);

export function normalizeQuestionText(
  input: string,
  options: {
    caseSensitive?: boolean;
    foldUmlauts?: boolean;
    ignorePunctuation?: boolean;
  } = {},
) {
  let value = input.normalize("NFKC").trim().replace(/\s+/gu, " ");
  if (!options.caseSensitive) value = value.toLowerCase();
  if (options.foldUmlauts)
    value = value.replace(
      /[ÄÖÜäöüßẞ]/g,
      (char) =>
        ({
          Ä: "Ae",
          Ö: "Oe",
          Ü: "Ue",
          ä: "ae",
          ö: "oe",
          ü: "ue",
          ß: "ss",
          ẞ: "SS",
        })[char] ?? char,
    );
  if (options.ignorePunctuation)
    value = value
      .replace(/\p{P}+/gu, " ")
      .trim()
      .replace(/\s+/gu, " ");
  return value;
}

const plain = (max: number, min = 1) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .refine(
      (value) =>
        !/[<>\p{Cf}\p{Cs}]/u.test(value) &&
        !/\p{Cc}/u.test(value.replace(/[\n\r\t]/g, "")),
    );
const label = plain(160);
const unique = (values: string[]) =>
  new Set(values.map((value) => normalizeQuestionText(value))).size ===
  values.length;
const alternatives = z
  .array(label)
  .min(1)
  .max(10)
  .refine(unique, "Wiederholte Antworten.");
const choice = z.strictObject({
  text: label,
  correct: z.boolean(),
  explanation: plain(300).optional(),
  alternatives: z.array(label).max(6).refine(unique).optional(),
});
const choices = (multi: boolean) =>
  z
    .array(choice)
    .min(multi ? 3 : 2)
    .max(6)
    .superRefine((rows, context) => {
      const correct = rows.filter((row) => row.correct).length;
      if (!unique(rows.map((row) => row.text)))
        context.addIssue({
          code: "custom",
          message: "Antworten müssen eindeutig sein.",
        });
      if (multi ? correct < 2 || correct === rows.length : correct !== 1)
        context.addIssue({
          code: "custom",
          message: multi
            ? "Mindestens zwei richtige und eine falsche Antwort sind erforderlich."
            : "Genau eine richtige Antwort ist erforderlich.",
        });
    });
const numeric = {
  value: z.number().min(-1e15).max(1e15),
  unit: plain(40, 0),
  requireUnit: z.boolean(),
  decimals: z.number().int().min(0).max(10),
  absoluteTolerance: z.number().min(0).max(1e15),
  relativeTolerance: z.number().min(0).max(1),
  range: z.tuple([z.number(), z.number()]).optional(),
};
function numericValid(value: z.infer<z.ZodObject<typeof numeric>>) {
  return (
    (!value.requireUnit || Boolean(value.unit)) &&
    (!value.range ||
      (value.range[0] <= value.value && value.value <= value.range[1]))
  );
}
const itemId = z.string().regex(/^[a-z][a-z0-9_-]{0,31}$/);
const item = z.strictObject({ id: itemId, text: label });
const sourceUrl = z
  .url({ protocol: /^https?$/ })
  .max(500)
  .refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return !url.username && !url.password;
  });
export const questionSourceSchema = z
  .strictObject({
    title: plain(160),
    author: plain(100, 0),
    url: sourceUrl,
    published: z.iso.date().optional(),
    accessed: z.iso.date().optional(),
    description: plain(400, 0),
    status: z.enum(["TO_CHECK", "CHECKED"]),
    note: plain(240, 0),
  })
  .refine(
    (source) => source.status !== "CHECKED" || Boolean(source.accessed),
    "Eine geprüfte Quelle benötigt ein Abrufdatum.",
  );
const asset = z.strictObject({
  id: z.uuid(),
  description: plain(240),
  altText: plain(240),
  license: plain(100),
  credit: plain(140),
  source: sourceUrl,
});
export const solutionSchema = z.discriminatedUnion("format", [
  z.strictObject({
    format: z.literal("MULTIPLE_CHOICE"),
    options: choices(false),
  }),
  z.strictObject({
    format: z.literal("MULTIPLE_SELECT"),
    options: choices(true),
  }),
  z.strictObject({ format: z.literal("TRUE_FALSE"), answer: z.boolean() }),
  z
    .strictObject({
      format: z.literal("FREE_TEXT"),
      answers: alternatives,
      caseSensitive: z.boolean(),
      foldUmlauts: z.boolean(),
      ignorePunctuation: z.boolean(),
    })
    .refine(
      (value) =>
        new Set(value.answers.map((a) => normalizeQuestionText(a, value)))
          .size === value.answers.length,
      "Alternativen sind nach Normalisierung gleich.",
    ),
  z
    .strictObject({ format: z.literal("NUMBER"), ...numeric })
    .refine(numericValid, "Einheit oder Wertebereich prüfen."),
  z
    .strictObject({ format: z.literal("ESTIMATE"), ...numeric })
    .refine(numericValid, "Einheit oder Wertebereich prüfen."),
  z.strictObject({
    format: z.literal("ORDER"),
    items: z.array(label).min(2).max(10).refine(unique),
  }),
  z
    .strictObject({
      format: z.literal("MATCHING"),
      left: z.array(item).min(2).max(8),
      right: z.array(item).min(2).max(10),
      pairs: z
        .array(z.tuple([itemId, itemId]))
        .min(2)
        .max(8),
    })
    .refine((value) => {
      const left = value.left.map((i) => i.id),
        right = value.right.map((i) => i.id);
      const [matchedLeft, matchedRight] = [
        value.pairs.map((i) => i[0]),
        value.pairs.map((i) => i[1]),
      ];
      return (
        unique(left) &&
        unique(right) &&
        unique(value.left.map((i) => i.text)) &&
        unique(value.right.map((i) => i.text)) &&
        matchedLeft.length === left.length &&
        unique(matchedLeft) &&
        unique(matchedRight) &&
        matchedLeft.every((i) => left.includes(i)) &&
        matchedRight.every((i) => right.includes(i))
      );
    }, "Zuordnungen müssen vollständig und eindeutig sein."),
  z
    .strictObject({
      format: z.literal("CLOZE"),
      template: plain(1200),
      gaps: z
        .array(
          z.strictObject({
            id: itemId,
            answers: alternatives,
            choices: z.array(label).max(8).refine(unique).optional(),
          }),
        )
        .min(1)
        .max(8),
    })
    .refine((value) => {
      const ids = [
        ...value.template.matchAll(/\{([a-z][a-z0-9_-]{0,31})\}/g),
      ].map((m) => m[1] ?? "");
      return (
        unique(ids) &&
        ids.length === value.gaps.length &&
        unique(value.gaps.map((g) => g.id)) &&
        value.gaps.every(
          (g) =>
            ids.includes(g.id) &&
            (!g.choices?.length ||
              g.choices.some((c) => g.answers.includes(c))),
        )
      );
    }, "Jede Lücke benötigt genau eine passende Definition."),
  z
    .strictObject({
      format: z.literal("TIMELINE"),
      events: z
        .array(
          z.strictObject({
            text: label,
            year: z.number().int().min(-10000).max(9999),
            endYear: z.number().int().min(-10000).max(9999).optional(),
            precision: z.enum(["EXACT", "APPROXIMATE", "DISPUTED"]),
            date: z.iso.date().optional(),
            tolerance: z.number().int().min(0).max(1000).optional(),
          }),
        )
        .min(2)
        .max(10),
    })
    .refine(
      (value) =>
        unique(value.events.map((e) => e.text)) &&
        value.events.every(
          (e) =>
            (e.endYear === undefined || e.endYear >= e.year) &&
            (!e.date ||
              (+e.date.slice(0, 4) === e.year && e.precision === "EXACT")),
        ),
      "Zeitangaben oder Ereignisse sind widersprüchlich.",
    ),
  z.strictObject({ format: z.literal("IMAGE"), asset, answers: alternatives }),
  z.strictObject({ format: z.literal("AUDIO"), asset, answers: alternatives }),
  z.strictObject({
    format: z.literal("MAP"),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    radiusKm: z.number().positive().max(1000),
    region: label,
  }),
  z.strictObject({
    format: z.literal("HOTSPOT"),
    asset,
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
    radius: z.number().positive().max(1),
  }),
]);
const international = z.strictObject({
  canonicalId: z.uuid().toLowerCase(),
  answerIds: z.array(z.uuid().toLowerCase()).min(2).max(6).refine(unique),
  languageSpecific: z.boolean(),
  provenance: z
    .strictObject({
      source: z.enum(["open-quiz-bank", "wikidata", "mindclash"]),
      version: plain(128),
      reference: plain(512),
      license: z.enum(["CC0-1.0", "MINDCLASH"]),
    })
    .refine((p) => (p.source === "mindclash") === (p.license === "MINDCLASH")),
});
const draftFields = z.strictObject({
  schemaVersion: z.literal(1),
  text: plain(1200),
  categoryId: z.uuid(),
  language: z
    .string()
    .regex(/^[a-z]{2,8}(?:-[a-z0-9]{1,8}){0,3}$/i)
    .transform((value) => value.toLowerCase())
    .refine(
      (value) => isLocale(value.split("-")[0]),
      "Nicht unterstützte Fragensprache.",
    ),
  difficulty: z.enum(questionDifficulties),
  explanation: plain(3000, 0),
  timeLimit: z.number().int().min(5).max(180),
  hints: z.array(plain(300)).max(5),
  tags: z
    .array(plain(40))
    .max(12)
    .transform((tags) => tags.map((t) => normalizeQuestionText(t)))
    .refine(unique),
  notes: plain(1500, 0),
  sources: z.array(questionSourceSchema).max(10),
  currency: z
    .strictObject({
      checked: z.iso.date().optional(),
      nextReview: z.iso.date(),
      validUntil: z.iso.date().optional(),
    })
    .refine(
      (value) =>
        (!value.checked || value.checked <= value.nextReview) &&
        (!value.validUntil || value.validUntil >= value.nextReview),
    )
    .nullable(),
  translationOf: z.uuid().nullable(),
  international: international.optional(),
  solution: solutionSchema,
});
function validIdentity(
  draft: Omit<z.output<typeof draftFields>, "categoryId">,
) {
  if (!draft.international) return true;
  return (
    draft.translationOf === null &&
    supportedLocales.some((locale) => locale === draft.language) &&
    draft.solution.format === "MULTIPLE_CHOICE" &&
    draft.international.answerIds.length === draft.solution.options.length
  );
}
export const questionDraftSchema = draftFields.refine(
  validIdentity,
  "Invalid canonical question or answer identity.",
);
const contentSlug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const contentIdentitySchema = z
  .strictObject({
    key: z
      .string()
      .max(120)
      .regex(/^(en|de|fr|it|es|pt)\.[a-z0-9-]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/),
    revision: z.number().int().min(1).max(2147483647),
    world: contentSlug,
    category: contentSlug,
  })
  .refine((value) => value.key.split(".")[1] === value.world);

export type ContentIdentity = z.infer<typeof contentIdentitySchema>;

export const questionContentDraftSchema = draftFields
  .omit({ categoryId: true })
  .refine(validIdentity, "Invalid canonical question or answer identity.")
  .refine(
    (draft) =>
      (draft.language === "de-ch" || Boolean(draft.international)) &&
      draft.explanation.length > 0 &&
      draft.translationOf === null &&
      questionFormats[draft.solution.format][1] &&
      (draft.solution.format !== "MULTIPLE_CHOICE" ||
        draft.solution.options.length === 4) &&
      (draft.sources.length > 0 ||
        (draft.tags.includes("loesungsnachweis") && draft.notes.length > 0)) &&
      draft.sources.every((source) => source.status === "TO_CHECK") &&
      (!draft.currency ||
        Boolean(draft.currency.validUntil && !draft.currency.checked)),
    "Content benötigt eine unterstützte Sprachversion, eine Erklärung, ein Textformat und ungeprüfte Quellen oder einen Lösungsnachweis.",
  );

export type QuestionDraft = z.input<typeof questionDraftSchema>;
export type QuestionSolution = z.infer<typeof solutionSchema>;
export type QuestionSourceInput = z.infer<typeof questionSourceSchema>;

const validationLocales = {
  en: en().localeError,
  de: de().localeError,
  fr: fr().localeError,
  it: it().localeError,
  es: es().localeError,
  pt: pt().localeError,
};

export function validateQuestionDraft(input: unknown, locale?: Locale) {
  return questionDraftSchema.safeParse(
    input,
    locale ? { error: validationLocales[locale] } : undefined,
  );
}

export function qualityIssues(
  draft: QuestionDraft,
  today = new Date().toISOString().slice(0, 10),
  locale?: Locale,
) {
  const issues: { level: "BLOCK" | "WARN" | "TIP"; message: string }[] = [];
  const structure = validateQuestionDraft(draft, locale);
  if (!structure.success)
    return structure.error.issues.map((issue) => ({
      level: "BLOCK" as const,
      message: issue.path.join(".") + ": " + issue.message,
    }));
  if (!draft.explanation)
    issues.push({
      level: "BLOCK",
      message: "Eine Erklärung ist für die Freigabe erforderlich.",
    });
  if (!draft.sources.some((source) => source.status === "CHECKED"))
    issues.push({
      level: "BLOCK",
      message: "Mindestens eine redaktionell geprüfte Quelle ist erforderlich.",
    });
  if (draft.currency?.validUntil && draft.currency.validUntil < today)
    issues.push({ level: "BLOCK", message: "Die Gültigkeit ist abgelaufen." });
  if (draft.currency && draft.currency.nextReview < today)
    issues.push({
      level: "WARN",
      message: "Die Aktualitätsprüfung ist fällig.",
    });
  if (!questionFormats[draft.solution.format][1])
    issues.push({
      level: "BLOCK",
      message:
        "Dieses Format ist für die redaktionelle Veröffentlichung vorbereitet.",
    });
  if (draft.solution.format === "TRUE_FALSE")
    issues.push({
      level: "TIP",
      message: "Aussage auf Mehrdeutigkeit und fehlenden Kontext prüfen.",
    });
  if (!draft.tags.length)
    issues.push({
      level: "TIP",
      message: "Tags erleichtern die redaktionelle Suche.",
    });
  return issues;
}
