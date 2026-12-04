BEGIN;

ALTER TABLE "PlayerProfile"
  ADD COLUMN "bannerRef" TEXT,
  ADD COLUMN "accent" VARCHAR(16) NOT NULL DEFAULT 'violett';
ALTER TABLE "UserSettings"
  ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0 CHECK ("revision" >= 0),
  ADD COLUMN "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "showBio" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "showInterests" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "showSignature" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "showJoinedAt" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "showInterestsOnDashboard" BOOLEAN NOT NULL DEFAULT true;

INSERT INTO "PlayerProfile" ("userId", "displayName", "createdAt", "updatedAt")
  SELECT "id", "username", "createdAt", CURRENT_TIMESTAMP FROM "User"
  ON CONFLICT ("userId") DO NOTHING;
INSERT INTO "UserSettings" ("userId")
  SELECT "id" FROM "User" ON CONFLICT ("userId") DO NOTHING;

ALTER TABLE "User" DROP CONSTRAINT user_normalized_identity;
ALTER TABLE "User" ADD CONSTRAINT user_normalized_identity CHECK (
  username COLLATE "C" ~ '^[a-z0-9_-]{3,32}$'
  AND email COLLATE "C" ~ '^[a-z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$'
  AND ("passwordHash" IS NULL OR "passwordHash" LIKE '$argon2id$%' OR "passwordHash" LIKE '$2b$%')
);

CREATE TYPE "PlayerCategoryKind" AS ENUM ('FAVORITE', 'INTEREST', 'LOADOUT');
CREATE TABLE "PlayerCategoryPreference" (
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "categoryId" UUID NOT NULL REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "kind" "PlayerCategoryKind" NOT NULL,
  "position" INTEGER NOT NULL CHECK ("position" >= 0 AND "position" <
    CASE "kind" WHEN 'FAVORITE' THEN 500 WHEN 'INTEREST' THEN 6 ELSE 5 END),
  PRIMARY KEY ("userId", "kind", "categoryId"),
  UNIQUE ("userId", "kind", "position")
);
CREATE INDEX "PlayerCategoryPreference_categoryId_idx" ON "PlayerCategoryPreference"("categoryId");

COMMIT;
