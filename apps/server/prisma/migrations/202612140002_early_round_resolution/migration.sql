BEGIN;

ALTER TABLE "MatchRound"
  DROP CONSTRAINT game_round_dates,
  ADD CONSTRAINT game_round_dates CHECK (
    ("deadlineAt" IS NULL OR "deadlineAt" > "startedAt")
    AND ("resolvedAt" IS NULL OR "resolvedAt" >= "startedAt")
    AND ("revealUntil" IS NULL OR "revealUntil" > "resolvedAt")
  );

COMMIT;
