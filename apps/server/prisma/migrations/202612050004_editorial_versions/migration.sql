BEGIN;
ALTER TABLE "Question"
  ADD COLUMN editorial jsonb,
  ADD COLUMN "publishedVersion" integer,
  ADD COLUMN "authorId" uuid REFERENCES "User"(id) ON DELETE RESTRICT,
  ADD COLUMN "editorId" uuid REFERENCES "User"(id) ON DELETE RESTRICT,
  ADD COLUMN "normalizedKey" char(64),
  ADD COLUMN origin varchar(16),
  ADD COLUMN "originalId" uuid REFERENCES "Question"(id) ON DELETE RESTRICT,
  ADD CONSTRAINT editorial_object CHECK (editorial IS NULL OR jsonb_typeof(editorial) = 'object'),
  ADD CONSTRAINT publication_version CHECK ("publishedVersion" IS NULL OR "publishedVersion" BETWEEN 1 AND version),
  ADD CONSTRAINT editorial_origin CHECK (origin IS NULL OR origin IN ('MANUAL','IMPORTED','AI_GENERATED')),
  ADD CONSTRAINT translation_distinct CHECK ("originalId" IS DISTINCT FROM id);
CREATE INDEX "Question_normalizedKey_language_idx" ON "Question"("normalizedKey",language);
CREATE INDEX "Question_publishedVersion_idx" ON "Question"("publishedVersion");
CREATE INDEX "Question_updatedAt_id_idx" ON "Question"("updatedAt",id);
CREATE INDEX question_text_fts_idx ON "Question" USING gin (to_tsvector('simple',text));
CREATE TABLE "QuestionImportBatch" (
  id uuid PRIMARY KEY,
  "authorId" uuid NOT NULL REFERENCES "User"(id) ON DELETE RESTRICT,
  digest char(64) NOT NULL,
  result jsonb NOT NULL CHECK(jsonb_typeof(result)='array'),
  "createdAt" timestamptz(3) NOT NULL DEFAULT now()
);

-- Preserve the earlier database constraints for legacy callers. Managed content
-- additionally protects its typed editorial payload and publication pointer.
CREATE FUNCTION guard_editorial_question() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.editorial IS NOT NULL THEN
    IF NEW.editorial IS NULL OR NEW."authorId" IS DISTINCT FROM OLD."authorId" OR NEW.origin IS DISTINCT FROM OLD.origin THEN
      RAISE EXCEPTION 'Editorial ownership and origin are immutable' USING ERRCODE = '23514';
    END IF;
    IF NEW.version = OLD.version AND
       ROW(NEW.editorial,NEW.text,NEW."categoryId",NEW.type,NEW.difficulty,NEW.language,NEW.explanation,NEW."originalId")
       IS DISTINCT FROM
       ROW(OLD.editorial,OLD.text,OLD."categoryId",OLD.type,OLD.difficulty,OLD.language,OLD.explanation,OLD."originalId") THEN
      RAISE EXCEPTION 'Editorial content changes require a revision' USING ERRCODE = '23514';
    END IF;
  END IF;
  IF NEW.status = 'PUBLISHED' AND (
       NEW.editorial IS NULL OR NEW."publishedVersion" IS DISTINCT FROM NEW.version OR NEW."developmentKey" IS NOT NULL
       OR NOT EXISTS (SELECT 1 FROM "QuestionReview" WHERE "questionId"=NEW.id AND version=NEW.version AND status='APPROVED'
         AND "reviewerId" IS NOT NULL AND "reviewerId" IS DISTINCT FROM NEW."editorId")
   ) THEN
    RAISE EXCEPTION 'Publication requires independent review of this version' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER question_editorial_guard BEFORE INSERT OR UPDATE ON "Question"
  FOR EACH ROW EXECUTE FUNCTION guard_editorial_question();
CREATE OR REPLACE FUNCTION guard_question_content() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE option_count integer;
DECLARE correct_count integer;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.version < OLD.version OR (
      ROW(NEW."categoryId", NEW.text, NEW.type, NEW.difficulty, NEW.language, NEW.explanation)
      IS DISTINCT FROM ROW(OLD."categoryId", OLD.text, OLD.type, OLD.difficulty, OLD.language, OLD.explanation)
      AND OLD.status IN ('APPROVED', 'ARCHIVED', 'IN_REVIEW', 'PUBLISHED')
      AND NOT (NEW.status = 'DRAFT' AND NEW.version = OLD.version + 1)
    ) THEN
      RAISE EXCEPTION 'Protected question content requires a new draft version' USING ERRCODE = '23514';
    END IF;
    IF OLD.status = 'APPROVED' AND NEW.status NOT IN ('APPROVED', 'ARCHIVED', 'PUBLISHED')
       AND NOT (NEW.status = 'DRAFT' AND NEW.version = OLD.version + 1) THEN
      RAISE EXCEPTION 'Approved question must be revised as a new version' USING ERRCODE = '23514';
    END IF;
  END IF;
  IF NEW.status = 'APPROVED' THEN
    SELECT count(*), count(*) FILTER (WHERE "isCorrect") INTO option_count, correct_count
      FROM "QuestionOption" WHERE "questionId" = NEW.id;
    IF NEW."reviewedAt" IS NULL OR (NEW.editorial IS NULL AND correct_count <> 1)
       OR (NEW.editorial IS NULL AND NEW.type = 'TRUE_FALSE' AND option_count <> 2)
       OR (NEW.editorial IS NULL AND NEW.type = 'MULTIPLE_CHOICE' AND option_count NOT BETWEEN 2 AND 6)
       OR NOT EXISTS (SELECT 1 FROM "QuestionSource" WHERE "questionId" = NEW.id)
       OR NOT EXISTS (SELECT 1 FROM "Category" WHERE id = NEW."categoryId" AND active)
       OR NOT EXISTS (
         SELECT 1 FROM "QuestionReview" WHERE "questionId" = NEW.id AND version = NEW.version
           AND status = 'APPROVED' AND "reviewedAt" = NEW."reviewedAt"
       ) THEN
      RAISE EXCEPTION 'Approval requires valid options, an active category, sources and a versioned review' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION guard_question_children() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE parent_id uuid;
DECLARE parent_status "QuestionStatus";
BEGIN
  IF TG_OP = 'UPDATE' AND NEW."questionId" <> OLD."questionId" THEN
    RAISE EXCEPTION 'Question child cannot be reassigned' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'DELETE' THEN parent_id := OLD."questionId"; ELSE parent_id := NEW."questionId"; END IF;
  SELECT status INTO parent_status FROM "Question" WHERE id = parent_id FOR UPDATE;
  IF parent_status IN ('APPROVED', 'ARCHIVED', 'IN_REVIEW', 'PUBLISHED') THEN
    RAISE EXCEPTION 'Protected question options and sources cannot be changed' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
COMMIT;
