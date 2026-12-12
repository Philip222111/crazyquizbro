ALTER TABLE "Question"
  ADD COLUMN "contentKey" VARCHAR(120),
  ADD COLUMN "contentRevision" INTEGER,
  ADD COLUMN "contentQuestionVersion" INTEGER,
  ADD COLUMN "contentDigest" CHAR(64),
  ADD CONSTRAINT "Question_content_import_metadata" CHECK (
    num_nonnulls("contentKey", "contentRevision", "contentQuestionVersion", "contentDigest") = 0
    OR (
      num_nonnulls("contentKey", "contentRevision", "contentQuestionVersion", "contentDigest") = 4
      AND "contentRevision" > 0 AND "contentQuestionVersion" BETWEEN 1 AND version
      AND origin IS NOT DISTINCT FROM 'IMPORTED'
    )
  );

CREATE UNIQUE INDEX "Question_contentKey_key" ON "Question"("contentKey");
