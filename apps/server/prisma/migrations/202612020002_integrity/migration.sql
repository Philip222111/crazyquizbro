
BEGIN;

ALTER TABLE "User" ADD CONSTRAINT user_normalized_identity CHECK (
  username COLLATE "C" ~ '^[a-z0-9_]{3,32}$'
  AND email COLLATE "C" ~ '^[a-z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$'
  AND ("passwordHash" IS NULL OR "passwordHash" LIKE '$argon2id$%' OR "passwordHash" LIKE '$2b$%')
);
ALTER TABLE "PlayerProfile" ADD CONSTRAINT profile_valid CHECK (
  btrim("displayName") <> '' AND level > 0 AND experience >= 0 AND rating >= 0
);
ALTER TABLE "Category" ADD CONSTRAINT category_metadata CHECK (
  slug COLLATE "C" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND "themeColor" ~ '^#[0-9a-fA-F]{6}$'
  AND btrim(name) <> '' AND btrim(description) <> '' AND btrim("iconRef") <> '' AND "sortOrder" >= 0
);
ALTER TABLE "Question" ADD CONSTRAINT question_metadata CHECK (
  version > 0 AND btrim(text) <> '' AND btrim(explanation) <> ''
  AND language COLLATE "C" ~* '^[a-z]{2,8}(-[a-z0-9]{1,8})*$'
  AND ("developmentKey" IS NULL OR status = 'DRAFT')
);
ALTER TABLE "QuestionOption" ADD CONSTRAINT option_valid CHECK (position >= 0 AND btrim(text) <> '');
CREATE UNIQUE INDEX question_option_normalized_text ON "QuestionOption" ("questionId", lower(btrim(text)));
CREATE UNIQUE INDEX question_at_most_one_correct ON "QuestionOption" ("questionId") WHERE "isCorrect";
ALTER TABLE "QuestionSource" ADD CONSTRAINT source_valid CHECK (btrim(name) <> '' AND btrim(reference) <> '');
ALTER TABLE "QuestionReview" ADD CONSTRAINT review_valid CHECK (version > 0 AND btrim(comment) <> '');

ALTER TABLE "Match" ADD CONSTRAINT match_metadata CHECK (
  btrim(mode) <> '' AND btrim("ruleVersion") <> ''
  AND ("startedAt" IS NULL OR "startedAt" >= "createdAt")
  AND ("endedAt" IS NULL OR "endedAt" >= COALESCE("startedAt", "createdAt"))
);
ALTER TABLE "MatchParticipant" ADD CONSTRAINT participant_statistics CHECK (
  score >= 0 AND "correctCount" >= 0 AND "wrongCount" >= 0 AND "averageTimeMs" >= 0 AND placement > 0
);
ALTER TABLE "MatchRound" ADD CONSTRAINT round_metadata CHECK (
  number > 0 AND ("endedAt" IS NULL OR "startedAt" IS NULL OR "endedAt" >= "startedAt")
);
ALTER TABLE "MatchQuestion" ADD CONSTRAINT match_question_metadata CHECK (
  position >= 0 AND "questionVersion" > 0 AND "timeLimitMs" > 0 AND jsonb_typeof(snapshot) = 'object'
);
ALTER TABLE "PlayerAnswer" ADD CONSTRAINT answer_metadata CHECK (attempt > 0 AND "responseTimeMs" >= 0 AND points >= 0);
ALTER TABLE "MatchResult" ADD CONSTRAINT result_metadata CHECK (outcome <> 'PENDING' AND placement > 0 AND experience >= 0);

CREATE FUNCTION check_category_hierarchy() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."parentId" IS NULL THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW."parentId" IS NOT DISTINCT FROM OLD."parentId" THEN
    RETURN NEW;
  END IF;
  -- Serialize competing edge additions. READ COMMITTED statements observe the last committer.
  IF current_setting('transaction_isolation') <> 'read committed' THEN
    RAISE EXCEPTION 'Category edge changes require READ COMMITTED';
  END IF;
  PERFORM pg_advisory_xact_lock(42802, hashtext(current_schema()));
  IF EXISTS (
    WITH RECURSIVE ancestors(id, parent_id) AS (
      SELECT id, "parentId" FROM "Category" WHERE id = NEW."parentId"
      UNION
      SELECT c.id, c."parentId" FROM "Category" c JOIN ancestors a ON c.id = a.parent_id
    )
    SELECT 1 FROM ancestors WHERE id = NEW.id
  ) OR NEW."parentId" = NEW.id THEN
    RAISE EXCEPTION 'Category hierarchy cannot contain a cycle' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER category_acyclic BEFORE INSERT OR UPDATE OF "parentId" ON "Category"
  FOR EACH ROW EXECUTE FUNCTION check_category_hierarchy();

CREATE FUNCTION guard_question_content() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE option_count integer;
DECLARE correct_count integer;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.version < OLD.version OR (
      ROW(NEW."categoryId", NEW.text, NEW.type, NEW.difficulty, NEW.language, NEW.explanation)
      IS DISTINCT FROM ROW(OLD."categoryId", OLD.text, OLD.type, OLD.difficulty, OLD.language, OLD.explanation)
      AND OLD.status IN ('APPROVED', 'ARCHIVED', 'IN_REVIEW')
      AND NOT (NEW.status = 'DRAFT' AND NEW.version = OLD.version + 1)
    ) THEN
      RAISE EXCEPTION 'Protected question content requires a new draft version' USING ERRCODE = '23514';
    END IF;
    IF OLD.status = 'APPROVED' AND NEW.status NOT IN ('APPROVED', 'ARCHIVED')
       AND NOT (NEW.status = 'DRAFT' AND NEW.version = OLD.version + 1) THEN
      RAISE EXCEPTION 'Approved question must be revised as a new version' USING ERRCODE = '23514';
    END IF;
  END IF;
  IF NEW.status = 'APPROVED' THEN
    SELECT count(*), count(*) FILTER (WHERE "isCorrect") INTO option_count, correct_count
      FROM "QuestionOption" WHERE "questionId" = NEW.id;
    IF NEW."reviewedAt" IS NULL OR correct_count <> 1
       OR (NEW.type = 'TRUE_FALSE' AND option_count <> 2)
       OR (NEW.type = 'MULTIPLE_CHOICE' AND option_count NOT BETWEEN 2 AND 6)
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
CREATE TRIGGER question_approval_guard BEFORE INSERT OR UPDATE ON "Question"
  FOR EACH ROW EXECUTE FUNCTION guard_question_content();

CREATE FUNCTION guard_question_children() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE parent_id uuid;
DECLARE parent_status "QuestionStatus";
BEGIN
  IF TG_OP = 'UPDATE' AND NEW."questionId" <> OLD."questionId" THEN
    RAISE EXCEPTION 'Question child cannot be reassigned' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'DELETE' THEN parent_id := OLD."questionId"; ELSE parent_id := NEW."questionId"; END IF;
  SELECT status INTO parent_status FROM "Question" WHERE id = parent_id FOR UPDATE;
  IF parent_status IN ('APPROVED', 'ARCHIVED', 'IN_REVIEW') THEN
    RAISE EXCEPTION 'Protected question options and sources cannot be changed' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER question_option_guard BEFORE INSERT OR UPDATE OR DELETE ON "QuestionOption"
  FOR EACH ROW EXECUTE FUNCTION guard_question_children();
CREATE TRIGGER question_source_guard BEFORE INSERT OR UPDATE OR DELETE ON "QuestionSource"
  FOR EACH ROW EXECUTE FUNCTION guard_question_children();

CREATE FUNCTION guard_question_review() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_version integer;
DECLARE current_status "QuestionStatus";
BEGIN
  IF TG_OP <> 'INSERT' THEN
    -- Optional reviewer attribution can be nulled by account deletion.
    IF TG_OP = 'UPDATE' AND NEW."reviewerId" IS NULL AND
       ROW(NEW.id, NEW."questionId", NEW.status, NEW.comment, NEW."reviewedAt", NEW.version)
       IS NOT DISTINCT FROM ROW(OLD.id, OLD."questionId", OLD.status, OLD.comment, OLD."reviewedAt", OLD.version) THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Question reviews are append-only' USING ERRCODE = '23514';
  END IF;
  SELECT version, status INTO current_version, current_status FROM "Question" WHERE id = NEW."questionId" FOR UPDATE;
  IF current_version IS DISTINCT FROM NEW.version OR current_status IS DISTINCT FROM 'IN_REVIEW' THEN
    RAISE EXCEPTION 'A review must reference the submitted current version' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER question_review_guard BEFORE INSERT OR UPDATE OR DELETE ON "QuestionReview"
  FOR EACH ROW EXECUTE FUNCTION guard_question_review();

CREATE FUNCTION write_match_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE source "Question"%ROWTYPE;
DECLARE is_ranked boolean;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'Match question snapshots are immutable' USING ERRCODE = '23514';
  END IF;
  SELECT * INTO source FROM "Question" WHERE id = NEW."questionId" FOR UPDATE;
  SELECT ranked INTO is_ranked FROM "Match" WHERE id = NEW."matchId" FOR UPDATE;
  IF source.version IS DISTINCT FROM NEW."questionVersion"
    OR NOT EXISTS (SELECT 1 FROM "Category" WHERE id = source."categoryId" AND active)
    OR (is_ranked AND source.status <> 'APPROVED') THEN
    RAISE EXCEPTION 'Question version is ineligible for this match' USING ERRCODE = '23514';
  END IF;
  NEW.difficulty := source.difficulty;
  NEW.snapshot := jsonb_build_object(
    'id', source.id, 'text', source.text, 'type', source.type, 'difficulty', source.difficulty,
    'explanation', source.explanation, 'categoryId', source."categoryId", 'language', source.language,
    'options', (SELECT jsonb_agg(jsonb_build_object('id', id, 'text', text, 'isCorrect', "isCorrect") ORDER BY position)
                FROM "QuestionOption" WHERE "questionId" = source.id)
  );
  RETURN NEW;
END $$;
CREATE TRIGGER match_question_snapshot BEFORE INSERT OR UPDATE OR DELETE ON "MatchQuestion"
  FOR EACH ROW EXECUTE FUNCTION write_match_snapshot();

CREATE FUNCTION guard_match_ranked() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.ranked <> OLD.ranked AND EXISTS (SELECT 1 FROM "MatchQuestion" WHERE "matchId" = OLD.id) THEN
    RAISE EXCEPTION 'Ranked flag cannot change once questions are assigned' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER match_ranked_guard BEFORE UPDATE OF ranked ON "Match"
  FOR EACH ROW EXECUTE FUNCTION guard_match_ranked();

COMMIT;
