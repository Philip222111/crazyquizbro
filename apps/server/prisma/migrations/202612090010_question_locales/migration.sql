BEGIN;

-- A canonical fact has one answer key, regardless of the order or wording of its translations.
CREATE TABLE "CanonicalAnswerSet" (
  id uuid PRIMARY KEY,
  answers uuid[] NOT NULL CHECK (cardinality(answers) BETWEEN 2 AND 6),
  correct uuid NOT NULL CHECK (correct = ANY(answers)),
  "languageSpecific" boolean NOT NULL
);
CREATE TRIGGER canonical_answers_immutable BEFORE UPDATE OR DELETE ON "CanonicalAnswerSet"
  FOR EACH ROW EXECUTE FUNCTION forbid_revision_rewrite();
CREATE UNIQUE INDEX question_canonical_locale
  ON "Question" ((editorial->'international'->>'canonicalId'), lower(language))
  WHERE editorial->'international' IS NOT NULL;

CREATE FUNCTION guard_question_locale() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE meta jsonb := NEW.editorial->'international';
DECLARE ordered uuid[];
DECLARE sorted uuid[];
DECLARE solution uuid;
DECLARE canonical uuid;
BEGIN
  IF TG_OP='UPDATE' AND OLD.editorial->'international' IS NOT NULL AND
    (meta->>'canonicalId' IS DISTINCT FROM OLD.editorial->'international'->>'canonicalId'
      OR NEW.language IS DISTINCT FROM OLD.language) THEN
    RAISE EXCEPTION 'Question translation identity is immutable' USING ERRCODE='23514';
  END IF;
  IF meta IS NULL THEN RETURN NEW; END IF;
  IF NEW.language NOT IN ('en','de','fr','it','es','pt') OR NEW.type <> 'MULTIPLE_CHOICE'
    OR NEW."originalId" IS NOT NULL THEN
    RAISE EXCEPTION 'Invalid international version' USING ERRCODE='23514';
  END IF;
  canonical := (meta->>'canonicalId')::uuid;
  ordered := ARRAY(SELECT value::uuid FROM jsonb_array_elements_text(meta->'answerIds'));
  sorted := ARRAY(SELECT DISTINCT answer FROM unnest(ordered) answer ORDER BY answer);
  IF cardinality(sorted) <> cardinality(ordered)
     OR cardinality(ordered) IS DISTINCT FROM jsonb_array_length(NEW.editorial->'solution'->'options') THEN
    RAISE EXCEPTION 'Canonical answer identities do not match the options' USING ERRCODE='23514';
  END IF;
  SELECT ordered[o.pos] INTO STRICT solution
    FROM jsonb_array_elements(NEW.editorial->'solution'->'options') WITH ORDINALITY o(value,pos)
    WHERE (o.value->>'correct')::boolean;
  INSERT INTO "CanonicalAnswerSet"(id,answers,correct,"languageSpecific")
    VALUES(canonical,sorted,solution,(meta->>'languageSpecific')::boolean) ON CONFLICT DO NOTHING;
  IF NOT EXISTS (SELECT 1 FROM "CanonicalAnswerSet" c WHERE c.id=canonical AND c.answers=sorted
     AND c.correct=solution AND c."languageSpecific"=(meta->>'languageSpecific')::boolean) THEN
    RAISE EXCEPTION 'Translations must share a single canonical answer key' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER question_locale_guard BEFORE INSERT OR UPDATE OF editorial,language ON "Question"
  FOR EACH ROW EXECUTE FUNCTION guard_question_locale();

-- PostgreSQL runs BEFORE triggers alphabetically. The existing match_question_snapshot
-- first captures and validates the published revision using its local option row IDs.
CREATE FUNCTION localize_match_snapshot() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE config jsonb;
DECLARE meta jsonb;
DECLARE options jsonb;
DECLARE mapped jsonb;
BEGIN
  SELECT "gameConfig" INTO config FROM "Match" WHERE id=NEW."matchId";
  IF config IS NULL THEN RETURN NEW; END IF;
  IF config->>'language' IS NOT NULL AND
     split_part(lower(NEW.snapshot->>'language'),'-',1) IS DISTINCT FROM config->>'language' THEN
    RAISE EXCEPTION 'Match language and release language differ' USING ERRCODE='23514';
  END IF;
  SELECT CASE WHEN q.version=NEW."questionVersion" THEN q.editorial ELSE r.snapshot->'editorial' END->'international',
         CASE WHEN q.version=NEW."questionVersion" THEN
           (SELECT jsonb_agg(jsonb_build_object('id',o.id,'position',o.position)) FROM "QuestionOption" o WHERE o."questionId"=q.id)
           ELSE r.snapshot->'options' END
    INTO meta,options FROM "Question" q LEFT JOIN "QuestionRevision" r
      ON r."questionId"=q.id AND r.version=NEW."questionVersion" WHERE q.id=NEW."questionId";
  IF meta IS NULL THEN RETURN NEW; END IF;
  SELECT jsonb_agg(s.opt || jsonb_build_object('id',meta->'answerIds'->((o.opt->>'position')::int)) ORDER BY s.pos)
    INTO mapped FROM jsonb_array_elements(NEW.snapshot->'options') WITH ORDINALITY s(opt,pos)
    JOIN jsonb_array_elements(options) o(opt) ON o.opt->>'id'=s.opt->>'id';
  IF jsonb_array_length(mapped) IS DISTINCT FROM cardinality(NEW."optionOrder")
    OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(mapped) o JOIN "CanonicalAnswerSet" c
      ON c.id=(meta->>'canonicalId')::uuid AND c.correct=(o->>'id')::uuid WHERE (o->>'isCorrect')::boolean) THEN
    RAISE EXCEPTION 'Pinned options no longer match canonical answer key' USING ERRCODE='23514';
  END IF;
  NEW."optionOrder" := ARRAY(SELECT (o->>'id')::uuid FROM jsonb_array_elements(mapped) o);
  NEW.snapshot := NEW.snapshot || jsonb_build_object('canonicalId',meta->>'canonicalId','options',mapped);
  RETURN NEW;
END $$;
CREATE TRIGGER match_question_snapshot_locale BEFORE INSERT ON "MatchQuestion"
  FOR EACH ROW EXECUTE FUNCTION localize_match_snapshot();
COMMIT;
