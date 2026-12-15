-- HOST-02 authorizes exactly one immutable English snapshot. A per-row
-- Merkle proof avoids shipping private source data or answers with migrations.
CREATE FUNCTION host02_verified(q "Question") RETURNS boolean
LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
  path jsonb;
  slug text;
  fingerprint text;
  sibling text;
  parts text[];
BEGIN
  SELECT details->'proof' INTO path FROM "AdminAuditEvent"
  WHERE resource='question-version' AND "resourceId"=q.id::text || ':1'
    AND action='host02-opentdb-release' AND result='SUCCEEDED'
    AND details->>'contentKey'=q."contentKey" AND details->>'digest'=q."contentDigest"
    AND details->>'manifestHash'='5663700bd7519447e6f1fea0993d0561429c69859448483621929e0e2a513a74'
    AND details->>'source'='https://opentdb.com/'
    AND details->>'license'='https://creativecommons.org/licenses/by-sa/4.0/';
  IF path IS NULL OR jsonb_array_length(path) <> 13 OR NOT EXISTS (
    SELECT 1 FROM "QuestionSource" WHERE "questionId"=q.id AND reference='https://opentdb.com/'
      AND name='Open Trivia DB · CC BY-SA 4.0'
  ) THEN RETURN false; END IF;
  SELECT c.slug INTO STRICT slug FROM "Category" c WHERE c.id=q."categoryId";
  SELECT array_agg(field ORDER BY o.position, n) INTO parts
    FROM "QuestionOption" o
    CROSS JOIN LATERAL unnest(ARRAY[o.text,o."isCorrect"::text]) WITH ORDINALITY AS a(field,n)
    WHERE o."questionId"=q.id;
  IF parts IS NULL OR cardinality(parts) NOT IN (4,8) THEN RETURN false; END IF;
  parts := ARRAY[q."contentKey",q."contentDigest"::text,slug,q.text,q.explanation,q.difficulty::text] || parts;
  SELECT encode(sha256(convert_to(string_agg(encode(sha256(convert_to(part,'UTF8')),'hex'),'' ORDER BY n),'UTF8')),'hex')
    INTO fingerprint FROM unnest(parts) WITH ORDINALITY AS f(part,n);
  FOR sibling IN SELECT jsonb_array_elements_text(path) LOOP
    IF sibling IS NULL OR sibling !~ '^[0-9a-f]{64}$' THEN RETURN false; END IF;
    fingerprint := encode(sha256(convert_to(
      CASE WHEN fingerprint COLLATE "C" < sibling THEN fingerprint || sibling ELSE sibling || fingerprint END,
      'UTF8')), 'hex');
  END LOOP;
  RETURN fingerprint = '65bc51ea0ab8d59630cf5d0d144a57923145e55c9fc23b9b05424f13765c8040';
END $$;

CREATE OR REPLACE FUNCTION guard_editorial_question() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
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
    OR NOT EXISTS (
      SELECT 1 FROM "QuestionReview" r
      WHERE r."questionId"=NEW.id AND r.version=NEW.version AND r.status='APPROVED' AND r."reviewerId" IS NOT NULL
      AND (r."reviewerId" IS DISTINCT FROM NEW."editorId" OR (
        ((current_database()='mindclash_dev' AND current_schema()='public')
          OR (current_database()='mindclash_test' AND current_schema() ~ '^test_[0-9a-f]{32}$'))
        AND r."reviewedAt"=NEW."reviewedAt"
        AND EXISTS (
          SELECT 1 FROM "AdminAuditEvent" approval JOIN "AdminAuditEvent" publication
            ON publication.resource=approval.resource AND publication."resourceId"=approval."resourceId"
          WHERE approval.resource='question-version' AND approval."resourceId"=NEW.id::text || ':' || NEW.version::text
            AND approval.action='local-solo-approve' AND approval."actorId"=r."reviewerId"
            AND publication.action='local-solo-publish' AND publication."actorId" IS NOT NULL
            AND approval.details->>'mode'='LOCAL_SOLO' AND publication.details->>'mode'='LOCAL_SOLO'
            AND approval.details->>'catalog'=publication.details->>'catalog'
        )
      ))
    ) AND NOT (
      NEW.origin IS NOT DISTINCT FROM 'IMPORTED'
      AND NEW.language = 'en'
      AND coalesce(NEW."contentKey", '') ~ '^en[.]opentdb[.][0-9a-f]{64}$'
      AND NEW.version = 1 AND coalesce(NEW."contentQuestionVersion", 0) = 1
      AND NEW."authorId" IS NULL AND NEW."editorId" IS NULL
      AND (((
        (current_database()='mindclash_dev' AND current_schema()='public')
        OR (current_database()='mindclash_test' AND current_schema() ~ '^test_[0-9a-f]{32}$')
      )
      AND EXISTS (
        SELECT 1 FROM "AdminAuditEvent" evidence
        WHERE evidence.resource='question-version'
          AND evidence."resourceId"=NEW.id::text || ':' || NEW.version::text
          AND evidence.action='local-opentdb-release'
          AND evidence."actorId" IS NULL AND evidence.result='SUCCEEDED'
          AND evidence.details->>'contentKey'=NEW."contentKey"
          AND evidence.details->>'digest'=NEW."contentDigest"
      )) OR (
        NEW.type='MULTIPLE_CHOICE' AND NEW."contentRevision" IS NOT DISTINCT FROM 1
        AND NEW."reviewedAt" IS NOT NULL AND host02_verified(NEW) IS TRUE
      ))
    )
  ) THEN
    RAISE EXCEPTION 'Publication requires a versioned independent or authorized source review' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
