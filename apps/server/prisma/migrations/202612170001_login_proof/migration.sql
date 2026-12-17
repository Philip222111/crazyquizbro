-- Existing link tokens have no sentAt. They stay valid until expiry or replacement.
ALTER TABLE "AuthenticationToken" ADD COLUMN "sentAt" TIMESTAMPTZ(3),
  ADD COLUMN "attempts" INTEGER NOT NULL DEFAULT 0;

-- A password proof is never an AuthenticationSession.
CREATE TABLE "LoginChallenge" (
  "id" UUID PRIMARY KEY,
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "tokenHash" CHAR(64) NOT NULL UNIQUE,
  "binding" CHAR(64) NOT NULL,
  "previousHash" CHAR(64),
  "setup" TEXT,
  "remembered" BOOLEAN NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "LoginChallenge_userId_idx" ON "LoginChallenge"("userId");
CREATE INDEX "LoginChallenge_expiresAt_idx" ON "LoginChallenge"("expiresAt");
