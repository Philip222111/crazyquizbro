BEGIN;

ALTER TABLE "MatchRound" ADD COLUMN "pyramidCleared" BOOLEAN;

ALTER TABLE "MatchRound" ADD CONSTRAINT pyramid_resolution_phase CHECK (
  "pyramidCleared" IS NULL OR (
    "gamePhase" IS NOT NULL AND "gamePhase" IN ('RESOLVED', 'COMPLETED', 'CANCELLED')
  )
);

COMMIT;
