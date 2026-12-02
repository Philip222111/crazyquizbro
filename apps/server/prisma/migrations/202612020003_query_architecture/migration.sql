
BEGIN;

CREATE TABLE "QuestionRevision" (
  "questionId" UUID NOT NULL,
  "version" INTEGER NOT NULL CHECK ("version" > 0),
  "snapshot" JSONB NOT NULL CHECK (jsonb_typeof("snapshot") = 'object'),
  "recordedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "QuestionRevision_pkey" PRIMARY KEY ("questionId", "version"),
  CONSTRAINT "QuestionRevision_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "Category_active_parentId_sortOrder_slug_idx" ON "Category"("active", "parentId", "sortOrder", "slug");
CREATE INDEX "Question_status_language_difficulty_type_id_idx" ON "Question"("status", "language", "difficulty", "type", "id");

CREATE FUNCTION capture_question_revision() RETURNS trigger
LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  IF NEW.version = OLD.version THEN RETURN NEW; END IF;
  IF NEW.version <> OLD.version + 1 OR NEW.status <> 'DRAFT' THEN
    RAISE EXCEPTION 'A revision must increment the version and return to draft' USING ERRCODE = '23514';
  END IF;
  INSERT INTO "QuestionRevision" ("questionId", "version", "snapshot") VALUES (
    OLD.id, OLD.version,
    to_jsonb(OLD) || jsonb_build_object(
      'options', COALESCE((SELECT jsonb_agg(to_jsonb(o) ORDER BY o.position)
                            FROM "QuestionOption" o WHERE o."questionId" = OLD.id), '[]'::jsonb),
      'sources', COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY s.id)
                            FROM "QuestionSource" s WHERE s."questionId" = OLD.id), '[]'::jsonb),
      'reviews', COALESCE((SELECT jsonb_agg(to_jsonb(r) - 'reviewerId' ORDER BY r."reviewedAt", r.id)
                            FROM "QuestionReview" r WHERE r."questionId" = OLD.id AND r.version = OLD.version), '[]'::jsonb)
    )
  );
  RETURN NEW;
END $$;
CREATE TRIGGER question_revision_capture BEFORE UPDATE OF version ON "Question"
  FOR EACH ROW EXECUTE FUNCTION capture_question_revision();

CREATE FUNCTION forbid_revision_rewrite() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Question revisions are immutable' USING ERRCODE = '23514';
END $$;
CREATE TRIGGER question_revision_immutable BEFORE UPDATE OR DELETE ON "QuestionRevision"
  FOR EACH ROW EXECUTE FUNCTION forbid_revision_rewrite();

COMMIT;
