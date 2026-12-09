import { Prisma } from "@prisma/client";
import { ApiException } from "../../common/errors.js";
import type { CanonicalAlias } from "./question.dto.js";
import { hash, readDraft } from "./question-store.js";

async function revision(
  tx: Prisma.TransactionClient,
  key: string,
  version: number,
) {
  const rows = await tx.$queryRaw<{ id: string; editorial: unknown }[]>`
    SELECT q.id, CASE WHEN q.version = ${version} THEN q.editorial ELSE r.snapshot->'editorial' END AS editorial
    FROM "Question" q LEFT JOIN "QuestionRevision" r ON r."questionId"=q.id AND r.version=${version}
    WHERE q."contentKey"=${key} AND q."developmentKey" IS NULL AND q."originalId" IS NULL
      AND (q.version=${version} OR r.version IS NOT NULL) FOR SHARE OF q`;
  if (!rows[0]?.editorial) throw new ApiException("CONFLICT", 409);
  return { id: rows[0].id, draft: readDraft(rows[0].editorial) };
}

function answer(draft: ReturnType<typeof readDraft>) {
  if (draft.solution.format !== "MULTIPLE_CHOICE")
    throw new ApiException("CONFLICT", 409);
  const value = draft.solution.options.find((option) => option.correct)?.text;
  if (!value) throw new ApiException("CONFLICT", 409);
  return value;
}

function normalizedAnswer(value: string) {
  return value
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/\s*([(),])\s*/gu, "$1");
}

function evidence(text: string, correct: string) {
  return hash(JSON.stringify({ text, correct }));
}

export async function setCanonicalAlias(
  tx: Prisma.TransactionClient,
  input: CanonicalAlias,
) {
  const legacy = await revision(tx, input.legacy, input.legacyVersion);
  const equivalent = await revision(
    tx,
    input.equivalent,
    input.equivalentVersion,
  );
  const canonicalId = equivalent.draft.international?.canonicalId;
  if (
    !canonicalId ||
    legacy.draft.international ||
    legacy.draft.categoryId !== equivalent.draft.categoryId ||
    legacy.draft.language.toLowerCase().split("-")[0] !==
      equivalent.draft.language
  )
    throw new ApiException("CONFLICT", 409);
  const formerAnswer = answer(legacy.draft),
    currentAnswer = answer(equivalent.draft);
  const attestation = input.inverseEvidence;
  const matches = attestation
    ? attestation.legacy === evidence(legacy.draft.text, formerAnswer) &&
      attestation.equivalent === evidence(equivalent.draft.text, currentAnswer)
    : normalizedAnswer(formerAnswer) === normalizedAnswer(currentAnswer);
  if (!matches) throw new ApiException("CONFLICT", 409);
  const [existing] = await tx.$queryRaw<{ canonicalId: string }[]>`
    SELECT "canonicalId" FROM "QuestionCanonicalAlias"
    WHERE "questionId"=${legacy.id}::uuid AND version=${input.legacyVersion}`;
  if (existing && existing.canonicalId !== canonicalId)
    throw new ApiException("CONFLICT", 409);
  const linked = input.action === "link";
  const changed = Boolean(existing) !== linked;
  if (changed && linked)
    await tx.$executeRaw`INSERT INTO "QuestionCanonicalAlias" ("questionId",version,"canonicalId")
      VALUES (${legacy.id}::uuid,${input.legacyVersion},${canonicalId}::uuid)`;
  if (changed && !linked)
    await tx.$executeRaw`DELETE FROM "QuestionCanonicalAlias" WHERE "questionId"=${legacy.id}::uuid AND version=${input.legacyVersion}
      AND "canonicalId"=${canonicalId}::uuid`;
  return { questionId: legacy.id, canonicalId, linked, changed };
}
