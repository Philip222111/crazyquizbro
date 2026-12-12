BEGIN;
CREATE TABLE "QuizshowRoom" (
  id UUID PRIMARY KEY, code VARCHAR(10) NOT NULL UNIQUE, "hostSeat" UUID NOT NULL,
  language VARCHAR(8) NOT NULL, public BOOLEAN NOT NULL DEFAULT false,
  phase VARCHAR(16) NOT NULL CHECK (phase IN ('LOBBY', 'QUESTION', 'REVEAL', 'RESULTS', 'CANCELLED')),
  version INTEGER NOT NULL DEFAULT 1, "dueAt" TIMESTAMPTZ(3), "expiresAt" TIMESTAMPTZ(3) NOT NULL, state JSONB NOT NULL
);
CREATE INDEX "QuizshowRoom_dueAt_id_idx" ON "QuizshowRoom" ("dueAt", id);
CREATE INDEX "QuizshowRoom_public_phase_expiresAt_idx" ON "QuizshowRoom" (public, phase, "expiresAt");
CREATE TABLE "QuizshowSeat" (
  id UUID PRIMARY KEY, "roomId" UUID NOT NULL REFERENCES "QuizshowRoom"(id) ON DELETE CASCADE ON UPDATE CASCADE,
  "userId" UUID REFERENCES "User"(id) ON DELETE SET NULL ON UPDATE CASCADE,
  name VARCHAR(32) NOT NULL, avatar VARCHAR(50) NOT NULL, "seenAt" TIMESTAMPTZ(3) NOT NULL,
  removed BOOLEAN NOT NULL DEFAULT false, UNIQUE ("roomId", "userId")
);
CREATE INDEX "QuizshowSeat_userId_idx" ON "QuizshowSeat" ("userId");
CREATE TABLE "QuizshowResult" (
  "roomId" UUID NOT NULL REFERENCES "QuizshowRoom"(id) ON DELETE CASCADE ON UPDATE CASCADE,
  run INTEGER NOT NULL, "endedAt" TIMESTAMPTZ(3) NOT NULL, standings JSONB NOT NULL,
  PRIMARY KEY ("roomId", run)
);
COMMIT;
