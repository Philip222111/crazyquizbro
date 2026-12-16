-- A ticket identifies the pinned revision. It contains no snapshot, answers
-- or free text. The reporter may be detached during account erasure.
CREATE TABLE "QuestionReport" (
  "id" UUID PRIMARY KEY,
  "questionId" UUID NOT NULL REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "questionVersion" INTEGER NOT NULL CHECK ("questionVersion" > 0),
  "reporterId" UUID REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "language" VARCHAR(2) NOT NULL CHECK ("language" IN ('de','en','fr','it','es','pt')),
  "reason" VARCHAR(20) NOT NULL CHECK ("reason" IN ('SOLUTION','WORDING','TRANSLATION','EXPLANATION')),
  "status" VARCHAR(10) NOT NULL DEFAULT 'OPEN' CHECK ("status" IN ('OPEN','CLOSED')),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "QuestionReport_reporterId_questionId_questionVersion_key"
  ON "QuestionReport" ("reporterId","questionId","questionVersion");
CREATE INDEX "QuestionReport_status_createdAt_idx" ON "QuestionReport" ("status","createdAt");
