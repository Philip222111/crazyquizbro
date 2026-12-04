ALTER TYPE "UserRole" ADD VALUE 'MODERATOR';
ALTER TYPE "AccountStatus" ADD VALUE 'PENDING_VERIFICATION';
ALTER TYPE "AccountStatus" ADD VALUE 'DISABLED';

ALTER TABLE "User" ADD COLUMN "emailVerifiedAt" TIMESTAMPTZ(3);
CREATE UNIQUE INDEX "User_email_case_insensitive_key" ON "User" (lower("email"));
CREATE UNIQUE INDEX "User_username_case_insensitive_key" ON "User" (lower("username"));

CREATE TYPE "AuthenticationTokenPurpose" AS ENUM ('VERIFY_EMAIL', 'RESET_PASSWORD');
CREATE TABLE "AuthenticationSession" (
  "id" UUID PRIMARY KEY,
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "tokenHash" CHAR(64) NOT NULL UNIQUE,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastSeenAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  "remembered" BOOLEAN NOT NULL
);
CREATE INDEX "AuthenticationSession_userId_expiresAt_idx" ON "AuthenticationSession"("userId", "expiresAt");
CREATE INDEX "AuthenticationSession_expiresAt_idx" ON "AuthenticationSession"("expiresAt");

CREATE TABLE "AuthenticationToken" (
  "id" UUID PRIMARY KEY,
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "purpose" "AuthenticationTokenPurpose" NOT NULL,
  "tokenHash" CHAR(64) NOT NULL UNIQUE,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  UNIQUE ("userId", "purpose")
);
CREATE INDEX "AuthenticationToken_expiresAt_idx" ON "AuthenticationToken"("expiresAt");

CREATE TABLE "SecurityEvent" (
  "id" UUID PRIMARY KEY,
  "userId" UUID REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "type" VARCHAR(40) NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "SecurityEvent_createdAt_idx" ON "SecurityEvent"("createdAt");
