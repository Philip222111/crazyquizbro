BEGIN;

ALTER TYPE "Outcome" ADD VALUE 'SOLO';
ALTER TABLE "Match" ADD COLUMN "scoringVersion" VARCHAR(40);
ALTER TABLE "Match" ADD CONSTRAINT match_scoring_version CHECK (
  "scoringVersion" IS NULL OR ("gamePhase" IS NOT NULL AND btrim("scoringVersion") <> '')
);

ALTER TABLE "MatchParticipant"
  ADD COLUMN combo INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "longestCombo" INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT match_combo_bounds CHECK (combo BETWEEN 0 AND "longestCombo" AND "longestCombo" <= 30);

ALTER TABLE "PlayerAnswer" ADD COLUMN "scoreBreakdown" JSONB;
ALTER TABLE "PlayerAnswer" ADD CONSTRAINT answer_score_breakdown CHECK (
  "scoreBreakdown" IS NULL OR (
    jsonb_typeof("scoreBreakdown") = 'object'
    AND "gameOutcome" IS NOT NULL AND "gameOutcome" <> 'PENDING'
    AND ("scoreBreakdown"->>'total')::integer IS NOT DISTINCT FROM points
  )
);

ALTER TABLE "MatchResult" ADD COLUMN "scoreSummary" JSONB;
ALTER TABLE "MatchResult" ADD CONSTRAINT result_score_summary CHECK (
  "scoreSummary" IS NULL OR (jsonb_typeof("scoreSummary") = 'object' AND placement IS NOT NULL)
);

ALTER TABLE "GameEvent" ADD COLUMN "participantId" UUID;
ALTER TABLE "GameEvent" ADD CONSTRAINT "GameEvent_matchId_participantId_fkey"
  FOREIGN KEY ("matchId", "participantId") REFERENCES "MatchParticipant" ("matchId", id)
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "GameEvent" ADD CONSTRAINT scoring_event_visibility CHECK (
  (type IN ('ROUND_SCORE_CALCULATED','COMBO_MILESTONE_REACHED','COMBO_BROKEN','PERFECT_MATCH_ACHIEVED'))
  = ("participantId" IS NOT NULL)
);

CREATE FUNCTION guard_scoring_version() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."scoringVersion" IS DISTINCT FROM OLD."scoringVersion" THEN
    RAISE EXCEPTION 'Match scoring version is fixed at creation' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER match_scoring_version_guard BEFORE UPDATE OF "scoringVersion" ON "Match"
  FOR EACH ROW EXECUTE FUNCTION guard_scoring_version();

CREATE FUNCTION guard_answer_score() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."scoreBreakdown" IS NOT NULL THEN
    RAISE EXCEPTION 'Graded answer is immutable' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER answer_score_guard BEFORE UPDATE OR DELETE ON "PlayerAnswer"
  FOR EACH ROW EXECUTE FUNCTION guard_answer_score();

CREATE FUNCTION guard_result_score() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."scoreSummary" IS NOT NULL THEN
    RAISE EXCEPTION 'Final match score is immutable' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER result_score_guard BEFORE UPDATE OR DELETE ON "MatchResult"
  FOR EACH ROW EXECUTE FUNCTION guard_result_score();
COMMIT;
