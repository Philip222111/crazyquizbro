import { z } from "zod";
import { isLocale, type Locale } from "@mindclash/shared";
import {
  reportTicketSchema,
  type AnswerOutcome,
  type ReportReason,
  type ReviewEntry,
} from "@mindclash/shared/game";
import { eligibilityDay, questionHandlers, withinCurrency } from "./domain.js";
import { categories, validTranslation } from "./questions.js";
import {
  gameNotFound,
  storedConfig,
  type ManagedMatch,
  type Tx,
} from "./store.js";

const selection = z.object({ optionId: z.uuid() });
const display = z.object({
  text: z.string().min(1),
  explanation: z.string().min(1),
  options: z.array(z.object({ id: z.uuid(), text: z.string().min(1) })),
});
type ReleasedRow = {
  number: number;
  snapshot: unknown;
  answer: unknown;
  outcome: AnswerOutcome;
  translation: unknown;
  language: Locale | null;
  revision: number;
  questionId: string;
  ticket: ReviewEntry["ticket"];
  topic: ReviewEntry["topic"];
};

// One bounded read for the finished participant. Pinned content is still
// subject to withdrawal, category visibility and expiry, as in live play.
async function ownReviews(
  tx: Tx,
  match: ManagedMatch,
  participantId: string,
  now: Date,
): Promise<{ questionId: string; entry: ReviewEntry }[]> {
  const rows = await tx.$queryRaw<ReleasedRow[]>`
    ${categories}
    SELECT r.number, mq.snapshot, a.answer, a."gameOutcome" AS outcome,
      local.display AS translation, local.language,
      coalesce(local."questionId",mq."questionId") AS "questionId",
      CASE WHEN report.id IS NOT NULL THEN jsonb_build_object('id',report.id,'status',report.status) END AS ticket,
      coalesce(local."questionVersion",mq."questionVersion") AS revision,
      jsonb_build_object('id',c.id,'name',c.name,'slug',c.slug) AS topic
    FROM "PlayerAnswer" a
    JOIN "MatchQuestion" mq ON mq.id=a."matchQuestionId"
    JOIN "MatchRound" r ON r.id=mq."roundId"
    JOIN "Question" base ON base.id=mq."questionId"
    JOIN active_categories tree ON tree.id=(mq.snapshot->>'categoryId')::uuid AND tree.depth>1
    JOIN "Category" c ON c.id=tree.root
    LEFT JOIN "DuelTranslation" local ON local."matchQuestionId"=mq.id AND local."participantId"=a."participantId"
    JOIN "MatchParticipant" p ON p.id=a."participantId"
    LEFT JOIN "QuestionReport" report ON report."reporterId"=p."playerId"
      AND report."questionId"=coalesce(local."questionId",mq."questionId")
      AND report."questionVersion"=coalesce(local."questionVersion",mq."questionVersion")
    WHERE a."matchId"=${match.id}::uuid AND a."participantId"=${participantId}::uuid
      AND a.attempt=1 AND a."gameOutcome" IN ('CORRECT','INCORRECT','TIMEOUT')
      AND r."gamePhase"='COMPLETED' AND r."resolvedAt" IS NOT NULL
      AND base."publishedVersion" IS NOT NULL AND base.status NOT IN ('ARCHIVED','REJECTED')
      AND NOT EXISTS (
        SELECT 1 FROM "DuelTranslation" d JOIN "Question" q ON q.id=d."questionId"
        WHERE d."matchQuestionId"=mq.id AND NOT (${validTranslation(now)})
      )
    ORDER BY r.number`;
  const rules = questionHandlers.MULTIPLE_CHOICE;
  const baseLanguage = storedConfig(match).language;
  return rows.flatMap((row) => {
    const pinned = rules.parse.safeParse(row.snapshot);
    if (!pinned.success || !withinCurrency(pinned.data, eligibilityDay(now)))
      return [];
    const language = row.language ?? baseLanguage;
    if (!isLocale(language)) return [];
    const view =
      row.translation === null
        ? pinned.data
        : display.safeParse(row.translation).data;
    if (!view) return [];
    const selectedId = selection.safeParse(row.answer).data?.optionId;
    const solutionId = rules.correctOption(pinned.data);
    const solution = view.options.find((o) => o.id === solutionId)?.text;
    const selected =
      row.outcome === "TIMEOUT"
        ? null
        : view.options.find((o) => o.id === selectedId)?.text;
    if (!solution || selected === undefined) return [];
    return [
      {
        questionId: row.questionId,
        entry: {
          ticket: row.ticket,
          number: row.number,
          outcome: row.outcome,
          topic: row.topic,
          language,
          revision: row.revision,
          question: view.text,
          selected,
          solution,
          explanation: view.explanation,
        },
      },
    ];
  });
}

export async function releasedReview(
  tx: Tx,
  match: ManagedMatch,
  participantId: string,
  now: Date,
) {
  return (await ownReviews(tx, match, participantId, now)).map(
    ({ entry }) => entry,
  );
}

export async function reportQuestion(
  tx: Tx,
  match: ManagedMatch,
  participantId: string,
  reporterId: string,
  now: Date,
  number: number,
  reason: ReportReason,
) {
  const row = (await ownReviews(tx, match, participantId, now)).find(
    ({ entry }) => entry.number === number,
  );
  if (!row) throw gameNotFound();
  const {
    questionId,
    entry: { language, revision: questionVersion },
  } = row;
  const ticket = await tx.questionReport.upsert({
    where: {
      reporterId_questionId_questionVersion: {
        reporterId,
        questionId,
        questionVersion,
      },
    },
    create: { reporterId, questionId, questionVersion, language, reason },
    update: {},
    select: { id: true, status: true },
  });
  return reportTicketSchema.parse(ticket);
}
