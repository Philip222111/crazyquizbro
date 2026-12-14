BEGIN;
-- Only supplementary display text. Scoring always uses MatchQuestion.
CREATE TABLE "DuelTranslation" (
  "matchId" uuid NOT NULL,
  "matchQuestionId" uuid NOT NULL,
  "participantId" uuid NOT NULL,
  "questionId" uuid NOT NULL REFERENCES "Question"(id) ON DELETE RESTRICT,
  "questionVersion" integer NOT NULL CHECK ("questionVersion" > 0),
  language varchar(2) NOT NULL CHECK (language IN ('en','de','fr','it','es','pt')),
  display jsonb NOT NULL,
  PRIMARY KEY ("matchQuestionId","participantId"),
  FOREIGN KEY ("matchId","matchQuestionId") REFERENCES "MatchQuestion"("matchId",id) ON DELETE RESTRICT,
  FOREIGN KEY ("matchId","participantId") REFERENCES "MatchParticipant"("matchId",id) ON DELETE RESTRICT
);
CREATE TRIGGER duel_translation_immutable BEFORE UPDATE OR DELETE ON "DuelTranslation"
  FOR EACH ROW EXECUTE FUNCTION forbid_revision_rewrite();
COMMIT;
