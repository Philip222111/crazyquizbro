ALTER TABLE "AuthenticationSession" ADD COLUMN "verifiedRole" "UserRole",
  ADD COLUMN "factorVerifiedAt" TIMESTAMPTZ(3);
CREATE TABLE "SecondFactor" (
 "userId" UUID PRIMARY KEY REFERENCES "User"("id") ON DELETE CASCADE,
 "secret" TEXT, "lastStep" BIGINT,
 "recoveryHashes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
 "pending" TEXT, "pendingSession" UUID, "pendingUntil" TIMESTAMPTZ(3)
);
