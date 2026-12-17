-- AlterTable
ALTER TABLE "User" ADD COLUMN     "nameChange" VARCHAR(10),
ADD COLUMN     "nameDismissed" VARCHAR(64),
ADD COLUMN     "nameVersion" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "NameCase" (
    "id" UUID NOT NULL,
    "targetId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "username" VARCHAR(32) NOT NULL,
    "displayName" VARCHAR(80) NOT NULL,
    "rule" VARCHAR(256) NOT NULL,
    "status" VARCHAR(16) NOT NULL DEFAULT 'OPEN',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "NameCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NameReport" (
    "caseId" UUID NOT NULL,
    "reporterId" UUID NOT NULL,
    "reason" VARCHAR(16) NOT NULL DEFAULT 'NAME',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NameReport_pkey" PRIMARY KEY ("caseId","reporterId")
);

-- CreateTable
CREATE TABLE "NameHistory" (
    "id" UUID NOT NULL,
    "targetId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "oldUsername" VARCHAR(32) NOT NULL,
    "newUsername" VARCHAR(32) NOT NULL,
    "oldDisplayName" VARCHAR(80) NOT NULL,
    "newDisplayName" VARCHAR(80) NOT NULL,
    "oldCredit" VARCHAR(10),
    "kind" VARCHAR(16) NOT NULL,
    "rule" VARCHAR(256) NOT NULL,
    "reason" VARCHAR(400) NOT NULL,
    "moderatorId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NameHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NameRuleOverride" (
    "kind" VARCHAR(16) NOT NULL,
    "term" VARCHAR(64) NOT NULL,
    "enabled" BOOLEAN NOT NULL,

    CONSTRAINT "NameRuleOverride_pkey" PRIMARY KEY ("kind","term")
);

-- CreateIndex
CREATE INDEX "NameCase_status_priority_updatedAt_idx" ON "NameCase"("status", "priority", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "NameCase_targetId_version_key" ON "NameCase"("targetId", "version");

-- CreateIndex
CREATE INDEX "NameReport_reporterId_createdAt_idx" ON "NameReport"("reporterId", "createdAt");

-- CreateIndex
CREATE INDEX "NameReport_caseId_createdAt_idx" ON "NameReport"("caseId", "createdAt");

-- CreateIndex
CREATE INDEX "NameHistory_createdAt_idx" ON "NameHistory"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "NameHistory_targetId_version_key" ON "NameHistory"("targetId", "version");

-- AddForeignKey
ALTER TABLE "NameCase" ADD CONSTRAINT "NameCase_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NameReport" ADD CONSTRAINT "NameReport_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "NameCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NameReport" ADD CONSTRAINT "NameReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NameHistory" ADD CONSTRAINT "NameHistory_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE "NameCase" ADD CONSTRAINT "name_case_state" CHECK (
  status IN ('OPEN','REJECTED','RENAMED','STALE','UNDONE')
  AND priority BETWEEN 0 AND 2 AND version > 0);
ALTER TABLE "User" ADD CONSTRAINT "valid_name_change" CHECK (
  "nameChange" IS NULL OR "nameChange" IN ('DISPLAY','USERNAME','BOTH'));
ALTER TABLE "NameHistory" ADD CONSTRAINT "name_change_origin" CHECK (
  kind IN ('AUTO','MODERATOR','SELF','UNDO'));
-- Keep allocation of neutral names indexed even for large existing populations.
CREATE INDEX "PlayerProfile_neutral_idx" ON "PlayerProfile" (lower(normalize("displayName", NFKC)));
