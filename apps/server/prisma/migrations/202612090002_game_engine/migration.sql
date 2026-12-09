BEGIN;
CREATE TYPE "GameMatchPhase" AS ENUM (
  'WAITING_FOR_PLAYERS', 'READY', 'STARTING', 'IN_PROGRESS', 'FINISHING', 'COMPLETED', 'CANCELLED', 'FAILED'
);
CREATE TYPE "GameRoundPhase" AS ENUM ('PENDING','PREPARING','QUESTION_ACTIVE','RESOLVED','COMPLETED','CANCELLED');
CREATE TYPE "GameParticipantPhase" AS ENUM ('INVITED','JOINED','READY','ACTIVE','DISCONNECTED','FINISHED','ABANDONED');
CREATE TYPE "GameAnswerOutcome" AS ENUM ('PENDING','CORRECT','INCORRECT','TIMEOUT');
CREATE TYPE "GameEndReason" AS ENUM (
  'HOST_CANCELLED','ADMIN_CANCELLED','WAITING_EXPIRED','RECOVERY_EXPIRED','CONTENT_WITHDRAWN','INCONSISTENT_STATE'
);

ALTER TABLE "Match"
  ADD COLUMN "creatorId" UUID REFERENCES "User"(id) ON DELETE RESTRICT,
  ADD COLUMN "gameConfig" JSONB,
  ADD COLUMN "gamePhase" "GameMatchPhase",
  ADD COLUMN "gameVersion" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "gameRound" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "gameDueAt" TIMESTAMPTZ(3),
  ADD COLUMN "gameEndReason" "GameEndReason",
  ADD COLUMN "gameDurationMs" INTEGER,
  ADD CONSTRAINT game_match_metadata CHECK (
    "gameVersion" >= 0 AND "gameRound" >= 0 AND (
      "gamePhase" IS NULL OR (
        "creatorId" IS NOT NULL AND jsonb_typeof("gameConfig") IS NOT DISTINCT FROM 'object'
        AND ("gamePhase" IN ('COMPLETED','CANCELLED','FAILED')) = ("gameDueAt" IS NULL)
      )
    )
  );
CREATE INDEX "Match_gameDueAt_id_idx" ON "Match" ("gameDueAt", id);
CREATE INDEX "Match_creatorId_gamePhase_idx" ON "Match" ("creatorId", "gamePhase");

ALTER TABLE "MatchParticipant"
  ADD COLUMN "gamePhase" "GameParticipantPhase",
  ADD COLUMN "joinedAt" TIMESTAMPTZ(3),
  ADD COLUMN "readyAt" TIMESTAMPTZ(3),
  ADD COLUMN "lastSeenAt" TIMESTAMPTZ(3),
  ADD COLUMN "timeoutCount" INTEGER NOT NULL DEFAULT 0 CHECK ("timeoutCount" >= 0);

ALTER TABLE "MatchRound"
  ADD COLUMN "gamePhase" "GameRoundPhase",
  ADD COLUMN "preparingAt" TIMESTAMPTZ(3),
  ADD COLUMN "opensAt" TIMESTAMPTZ(3),
  ADD COLUMN "deadlineAt" TIMESTAMPTZ(3),
  ADD COLUMN "resolvedAt" TIMESTAMPTZ(3),
  ADD COLUMN "revealUntil" TIMESTAMPTZ(3),
  ADD CONSTRAINT game_round_dates CHECK (
    ("deadlineAt" IS NULL OR "deadlineAt" > "startedAt")
    AND ("resolvedAt" IS NULL OR "resolvedAt" >= "deadlineAt")
    AND ("revealUntil" IS NULL OR "revealUntil" > "resolvedAt")
  );

ALTER TABLE "MatchQuestion" ADD COLUMN "optionOrder" UUID[] NOT NULL DEFAULT ARRAY[]::UUID[];
CREATE UNIQUE INDEX game_match_question_unique ON "MatchQuestion" ("matchId", "questionId")
  WHERE cardinality("optionOrder") > 0;
CREATE UNIQUE INDEX game_round_question_unique ON "MatchQuestion" ("roundId")
  WHERE cardinality("optionOrder") > 0;

ALTER TABLE "PlayerAnswer" ALTER COLUMN correct DROP NOT NULL;
ALTER TABLE "PlayerAnswer" ADD COLUMN "gameOutcome" "GameAnswerOutcome";
ALTER TABLE "PlayerAnswer" ADD CONSTRAINT game_answer_outcome CHECK (
  CASE WHEN "gameOutcome" IS NULL THEN correct IS NOT NULL
  ELSE attempt = 1 AND (("gameOutcome" IN ('PENDING','TIMEOUT') AND correct IS NULL)
    OR ("gameOutcome" = 'CORRECT' AND correct IS TRUE)
    OR ("gameOutcome" = 'INCORRECT' AND correct IS FALSE))
  END
);

CREATE TABLE "GameEvent" (
  id UUID PRIMARY KEY,
  "matchId" UUID NOT NULL REFERENCES "Match"(id) ON DELETE RESTRICT,
  "roundId" UUID,
  version INTEGER NOT NULL CHECK (version > 0),
  type VARCHAR(35) NOT NULL,
  at TIMESTAMPTZ(3) NOT NULL,
  "schemaVersion" INTEGER NOT NULL DEFAULT 1 CHECK ("schemaVersion" = 1),
  FOREIGN KEY ("matchId", "roundId") REFERENCES "MatchRound"("matchId",id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX "GameEvent_matchId_version_key" ON "GameEvent" ("matchId", version);

CREATE TABLE "GameCommand" (
  "actorId" UUID NOT NULL REFERENCES "User"(id) ON DELETE RESTRICT,
  "requestId" UUID NOT NULL,
  "matchId" UUID NOT NULL REFERENCES "Match"(id) ON DELETE RESTRICT,
  digest CHAR(64) NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  PRIMARY KEY ("actorId", "requestId")
);
CREATE INDEX "GameCommand_matchId_idx" ON "GameCommand" ("matchId");

-- Managed matches pin editorial releases, including historical revisions.
-- Legacy callers retain the existing current-version snapshot contract.
CREATE OR REPLACE FUNCTION write_match_snapshot() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE source "Question"%ROWTYPE;
DECLARE game "Match"%ROWTYPE;
DECLARE content jsonb;
DECLARE ordered jsonb;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'Match question snapshots are immutable' USING ERRCODE = '23514';
  END IF;
  SELECT * INTO game FROM "Match" WHERE id = NEW."matchId";
  IF game."gamePhase" IS NOT NULL THEN
    SELECT * INTO game FROM "Match" WHERE id = NEW."matchId" FOR UPDATE;
    IF game."gamePhase" IS DISTINCT FROM 'WAITING_FOR_PLAYERS' OR game.ranked THEN
      RAISE EXCEPTION 'Managed question slots are fixed before start' USING ERRCODE = '23514';
    END IF;
    SELECT * INTO source FROM "Question" WHERE id = NEW."questionId" FOR SHARE;
    IF source."publishedVersion" IS DISTINCT FROM NEW."questionVersion"
      OR source."developmentKey" IS NOT NULL OR source.status IN ('ARCHIVED','REJECTED') THEN
      RAISE EXCEPTION 'Game question must reference a published editorial revision' USING ERRCODE = '23514';
    END IF;
    IF source.version = NEW."questionVersion" THEN
      content := to_jsonb(source) || jsonb_build_object('options', (
        SELECT jsonb_agg(jsonb_build_object('id', id, 'text', text, 'isCorrect', "isCorrect"))
        FROM "QuestionOption" WHERE "questionId" = source.id
      ));
    ELSE
      SELECT snapshot INTO content FROM "QuestionRevision"
      WHERE "questionId" = source.id AND version = NEW."questionVersion";
    END IF;
    IF content->>'type' IS DISTINCT FROM 'MULTIPLE_CHOICE'
      OR NOT coalesce(content->'editorial'->'sources' @> '[{"status":"CHECKED"}]', false)
      OR jsonb_typeof(content->'options') IS DISTINCT FROM 'array'
      OR NOT EXISTS (SELECT 1 FROM "MatchRound" r JOIN "Category" c ON c.id = r."categoryId"
        WHERE r.id = NEW."roundId" AND r."matchId" = NEW."matchId"
        AND c.id = (content->>'categoryId')::uuid AND c.active AND c."archivedAt" IS NULL AND c."parentId" IS NOT NULL)
      THEN RAISE EXCEPTION 'Game question snapshot is ineligible' USING ERRCODE = '23514';
    END IF;
    SELECT jsonb_agg(o.value ORDER BY ids.position) INTO ordered
      FROM unnest(NEW."optionOrder") WITH ORDINALITY AS ids(id, position)
      JOIN jsonb_array_elements(content->'options') AS o(value) ON o.value->>'id' = ids.id::text;
    IF cardinality(NEW."optionOrder") NOT BETWEEN 2 AND 6
      OR cardinality(NEW."optionOrder") <> jsonb_array_length(content->'options')
      OR jsonb_array_length(ordered) IS DISTINCT FROM cardinality(NEW."optionOrder")
      OR (SELECT count(DISTINCT id) FROM unnest(NEW."optionOrder") id) <> cardinality(NEW."optionOrder")
      OR (SELECT count(*) FROM jsonb_array_elements(ordered) o WHERE o->'isCorrect' = 'true') <> 1
      THEN RAISE EXCEPTION 'Game option order is invalid' USING ERRCODE = '23514';
    END IF;
    NEW.difficulty := (content->>'difficulty')::"Difficulty";
    NEW.snapshot := jsonb_build_object(
      'id',source.id,'text',content->>'text','type',content->>'type','difficulty',NEW.difficulty,
      'explanation',content->>'explanation','categoryId',content->>'categoryId','language',content->>'language',
      'currency',content->'editorial'->'currency','options',ordered
    );
  ELSE
    SELECT * INTO source FROM "Question" WHERE id = NEW."questionId" FOR UPDATE;
    SELECT * INTO game FROM "Match" WHERE id = NEW."matchId" FOR UPDATE;
    IF game."gamePhase" IS NOT NULL
      OR source.version IS DISTINCT FROM NEW."questionVersion"
      OR NOT EXISTS (SELECT 1 FROM "Category" WHERE id = source."categoryId" AND active)
      OR (game.ranked AND source.status <> 'APPROVED') THEN
      RAISE EXCEPTION 'Question version is ineligible for this match' USING ERRCODE = '23514';
    END IF;
    NEW.difficulty := source.difficulty;
    NEW.snapshot := jsonb_build_object(
      'id', source.id, 'text', source.text, 'type', source.type, 'difficulty', source.difficulty,
      'explanation', source.explanation, 'categoryId', source."categoryId", 'language', source.language,
      'options', (SELECT jsonb_agg(jsonb_build_object('id', id, 'text', text, 'isCorrect', "isCorrect") ORDER BY position)
                  FROM "QuestionOption" WHERE "questionId" = source.id)
    );
  END IF;
  RETURN NEW;
END $$;
COMMIT;
