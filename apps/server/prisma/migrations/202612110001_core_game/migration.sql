BEGIN;
-- CreateTable
CREATE TABLE "CoreRating" (
    "userId" UUID NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 1000,
    "matches" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CoreRating_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "CoreQueue" (
    "userId" UUID NOT NULL,
    "mode" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "queuedAt" TIMESTAMPTZ(3) NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "matchId" UUID,

    CONSTRAINT "CoreQueue_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "CoreLobby" (
    "matchId" UUID NOT NULL,
    "code" VARCHAR(10) NOT NULL,
    "rematchOf" UUID,

    CONSTRAINT "CoreLobby_pkey" PRIMARY KEY ("matchId")
);

-- CreateTable
CREATE TABLE "CoreInvite" (
    "matchId" UUID NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "CoreInvite_pkey" PRIMARY KEY ("matchId","userId")
);

-- CreateTable
CREATE TABLE "CoreFriendship" (
    "id" VARCHAR(73) NOT NULL,
    "requesterId" UUID NOT NULL,
    "recipientId" UUID NOT NULL,
    "accepted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "CoreFriendship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoreBlock" (
    "userId" UUID NOT NULL,
    "blockedId" UUID NOT NULL,

    CONSTRAINT "CoreBlock_pkey" PRIMARY KEY ("userId","blockedId")
);

-- CreateIndex
CREATE INDEX "CoreRating_value_userId_idx" ON "CoreRating"("value" DESC, "userId");

-- CreateIndex
CREATE INDEX "CoreQueue_mode_language_capacity_expiresAt_idx" ON "CoreQueue"("mode", "language", "capacity", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "CoreLobby_code_key" ON "CoreLobby"("code");

-- CreateIndex
CREATE UNIQUE INDEX "CoreLobby_rematchOf_key" ON "CoreLobby"("rematchOf");

-- CreateIndex
CREATE INDEX "CoreInvite_userId_idx" ON "CoreInvite"("userId");

-- CreateIndex
CREATE INDEX "CoreFriendship_requesterId_idx" ON "CoreFriendship"("requesterId");

-- CreateIndex
CREATE INDEX "CoreFriendship_recipientId_idx" ON "CoreFriendship"("recipientId");

-- CreateIndex
CREATE INDEX "CoreBlock_blockedId_idx" ON "CoreBlock"("blockedId");

-- AddForeignKey
ALTER TABLE "CoreRating" ADD CONSTRAINT "CoreRating_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreQueue" ADD CONSTRAINT "CoreQueue_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreQueue" ADD CONSTRAINT "CoreQueue_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "Match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreLobby" ADD CONSTRAINT "CoreLobby_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "Match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreInvite" ADD CONSTRAINT "CoreInvite_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "CoreLobby"("matchId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreInvite" ADD CONSTRAINT "CoreInvite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreFriendship" ADD CONSTRAINT "CoreFriendship_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreFriendship" ADD CONSTRAINT "CoreFriendship_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreBlock" ADD CONSTRAINT "CoreBlock_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoreBlock" ADD CONSTRAINT "CoreBlock_blockedId_fkey" FOREIGN KEY ("blockedId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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
    IF game."gamePhase" IS DISTINCT FROM 'WAITING_FOR_PLAYERS' OR (game.ranked AND game.mode <> 'RANKED') THEN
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
