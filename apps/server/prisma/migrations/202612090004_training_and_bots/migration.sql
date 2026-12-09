BEGIN;
ALTER TABLE "Match"
  ADD CONSTRAINT training_is_unranked CHECK (mode <> 'TRAINING' OR NOT ranked);
CREATE INDEX "Match_creatorId_mode_endedAt_idx" ON "Match" ("creatorId", mode, "endedAt");

CREATE TYPE "ParticipantKind" AS ENUM ('HUMAN', 'BOT');
ALTER TABLE "MatchParticipant" ALTER COLUMN "playerId" DROP NOT NULL,
  ADD COLUMN kind "ParticipantKind" NOT NULL DEFAULT 'HUMAN',
  ADD COLUMN "botSpec" JSONB,
  ADD CONSTRAINT participant_identity_kind CHECK (
    (kind = 'HUMAN' AND "playerId" IS NOT NULL AND "botSpec" IS NULL) OR
    (kind = 'BOT' AND "playerId" IS NULL AND "botSpec" IS NOT NULL AND jsonb_typeof("botSpec") = 'object')
  );

CREATE FUNCTION guard_bot_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.kind IS DISTINCT FROM OLD.kind OR NEW."botSpec" IS DISTINCT FROM OLD."botSpec" THEN
      RAISE EXCEPTION 'Participant identity is immutable' USING ERRCODE = '23514';
    END IF;
  ELSIF NEW.kind = 'BOT' AND NOT EXISTS (
    SELECT 1 FROM "Match" WHERE id = NEW."matchId" AND mode = 'TRAINING' AND NOT ranked
  ) THEN
    RAISE EXCEPTION 'Bots require unranked training' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER fixed_bot_identity BEFORE INSERT OR UPDATE OF kind, "botSpec" ON "MatchParticipant"
  FOR EACH ROW EXECUTE FUNCTION guard_bot_identity();

CREATE TABLE "BotTurn" (
  "matchId" UUID NOT NULL,
  "participantId" UUID NOT NULL,
  "matchQuestionId" UUID NOT NULL,
  "optionId" UUID,
  "fireAt" TIMESTAMPTZ(3),
  "handledAt" TIMESTAMPTZ(3),
  PRIMARY KEY ("participantId", "matchQuestionId"),
  CONSTRAINT "BotTurn_matchId_participantId_fkey" FOREIGN KEY ("matchId", "participantId") REFERENCES "MatchParticipant" ("matchId", id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "BotTurn_matchId_matchQuestionId_fkey" FOREIGN KEY ("matchId", "matchQuestionId") REFERENCES "MatchQuestion" ("matchId", id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT valid_bot_turn CHECK (("fireAt" IS NULL) = ("optionId" IS NULL) AND
    ("handledAt" IS NULL OR ("fireAt" IS NOT NULL AND "handledAt" >= "fireAt")))
);
CREATE INDEX "BotTurn_matchId_matchQuestionId_fireAt_idx" ON "BotTurn" ("matchId", "matchQuestionId", "fireAt");
CREATE FUNCTION guard_bot_plan() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (NEW."matchId", NEW."participantId", NEW."matchQuestionId", NEW."optionId", NEW."fireAt")
       IS DISTINCT FROM (OLD."matchId", OLD."participantId", OLD."matchQuestionId", OLD."optionId", OLD."fireAt")
    OR (OLD."handledAt" IS NOT NULL AND OLD."handledAt" IS DISTINCT FROM NEW."handledAt") THEN
    RAISE EXCEPTION 'Bot decision is immutable' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER fixed_bot_decision BEFORE UPDATE ON "BotTurn" FOR EACH ROW EXECUTE FUNCTION guard_bot_plan();
COMMIT;
