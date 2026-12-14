BEGIN;

ALTER TABLE "BotTurn"
  DROP CONSTRAINT valid_bot_turn,
  ADD CONSTRAINT valid_bot_turn CHECK (
    ("fireAt" IS NULL) = ("optionId" IS NULL)
    AND ("handledAt" IS NULL OR "fireAt" IS NOT NULL)
  );

COMMIT;
