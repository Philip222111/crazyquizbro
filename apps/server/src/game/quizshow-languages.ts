import { asLocale, type Locale } from "@mindclash/shared";
import type { QuizshowSeat } from "@prisma/client";
import { ApiException } from "../common/errors.js";
import { questionHandlers } from "./domain.js";
import {
  categories,
  eligibleReleases,
  gameSnapshot,
  releaseFields,
} from "./questions.js";
import type { ShowState } from "./quizshow-state.js";
import type { Tx } from "./store.js";

const insufficient = () => new ApiException("GAME_POOL_INSUFFICIENT", 409);

// Pin once per language and question, never per frame or per connection.
// Votes, swaps, hints and rewards continue to use the room's original IDs.
export async function pinShowLanguages(
  tx: Tx,
  state: ShowState,
  seats: QuizshowSeat[],
  base: string,
  now: Date,
) {
  const active = seats.flatMap((s) =>
    !s.removed && s.userId ? [{ id: s.id, userId: s.userId }] : [],
  );
  const settings = await tx.userSettings.findMany({
    where: { userId: { in: active.map((s) => s.userId) } },
    select: { userId: true, language: true },
  });
  const choices = new Map(
    settings.map(({ userId, language }) => [
      userId,
      asLocale(language.toLowerCase().split("-")[0]),
    ]),
  );
  const others = [...new Set(choices.values())].filter((code) => code !== base);
  if (!others.length) return;

  const anchors = state.questions.flatMap(({ primary, spare }) =>
    spare ? [primary, spare] : [primary],
  );
  const ids = anchors.map((q) => q.id);
  const rows = await tx.$queryRaw<
    {
      fact: string;
      language: Locale;
      snapshot: unknown;
      keys: string[];
    }[]
  >`
    ${categories}, anchors AS (
      SELECT release.editorial->'international'->>'canonicalId' AS fact
      FROM "Question" q ${releaseFields}
      WHERE q.id = ANY(${ids}::uuid[])
        AND release.editorial->'international'->'languageSpecific' = 'false'::jsonb
    )
    SELECT release.editorial->'international'->>'canonicalId' AS fact,
      release.language, ${gameSnapshot} AS snapshot,
      release.editorial->'international'->'answerIds' AS keys
    ${eligibleReleases(now, "MULTIPLE_CHOICE")}
      AND release.language = ANY(${[base, ...others]}::text[])
      AND release.editorial->'international'->'languageSpecific' = 'false'::jsonb
      AND release.editorial->'international'->>'canonicalId' IN (SELECT fact FROM anchors)
    FOR SHARE OF q`;
  // Standalone single-language installations have no international groups.
  if (!rows.length) {
    const [catalogue] = await tx.$queryRaw<
      { hosted: boolean }[]
    >`SELECT EXISTS (SELECT FROM "TrialFingerprint") AS hosted`;
    if (catalogue?.hosted) throw insufficient();
    return;
  }
  const rules = questionHandlers.MULTIPLE_CHOICE;
  type Translation = { question: (typeof anchors)[number]; keys: string[] };
  const groups = new Map<string, Map<string, Translation>>();
  const byId = new Map<string, string>();
  for (const { fact, language, snapshot, keys } of rows) {
    const parsed = rules.parse.safeParse(snapshot);
    if (
      !parsed.success ||
      !Array.isArray(keys) ||
      keys.length !== parsed.data.options.length ||
      new Set(keys).size !== keys.length ||
      keys.some((key) => typeof key !== "string")
    )
      throw insufficient();
    const group = groups.get(fact) ?? new Map<string, Translation>();
    if (group.has(language)) throw insufficient();
    group.set(language, { question: parsed.data, keys });
    groups.set(fact, group);
    byId.set(parsed.data.id, fact);
  }

  const translations: NonNullable<ShowState["translations"]> = {};
  for (const anchor of anchors) {
    const group = groups.get(byId.get(anchor.id) ?? "");
    const source = group?.get(base);
    if (!source) throw insufficient();
    const variants: (typeof translations)[string] = {};
    for (const language of others) {
      const target = group?.get(language);
      if (
        !target ||
        target.question.categoryId !== anchor.categoryId ||
        target.question.difficulty !== anchor.difficulty ||
        target.keys.length !== source.keys.length
      )
        throw insufficient();
      const options = anchor.options.map((option) => {
        const index = source.question.options.findIndex(
          (o) => o.id === option.id,
        );
        const key = source.keys[index];
        const local = key && target.question.options[target.keys.indexOf(key)];
        if (!local || local.isCorrect !== option.isCorrect)
          throw insufficient();
        return { ...option, text: local.text };
      });
      variants[language] = { ...target.question, options };
    }
    translations[anchor.id] = variants;
  }
  state.translations = translations;
  state.languages = Object.fromEntries(
    active.map((s) => [s.id, choices.get(s.userId) ?? base]),
  );
}
