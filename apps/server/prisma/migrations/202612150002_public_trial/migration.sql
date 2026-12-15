-- HOST-03: one owner-authorized test snapshot, without storing answers in Git.
CREATE TABLE "TrialFingerprint" (digest bytea PRIMARY KEY CHECK (octet_length(digest)=32));
CREATE FUNCTION check_trial_batch() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 IF (SELECT count(*)<>144000 OR encode(sha256(convert_to(string_agg(encode(digest,'hex'),'' ORDER BY digest),'UTF8')),'hex')
   <> 'bb1111cccfa288c7325ea098ad1a7832ca97a6fe39526d3f98f3fc5c6c8343a6' FROM incoming) THEN
   RAISE EXCEPTION 'Unrecognized trial batch' USING ERRCODE='23514';
 END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER trial_batch AFTER INSERT ON "TrialFingerprint" REFERENCING NEW TABLE AS incoming
 FOR EACH STATEMENT EXECUTE FUNCTION check_trial_batch();
CREATE TRIGGER trial_immutable BEFORE UPDATE OR DELETE ON "TrialFingerprint"
 FOR EACH ROW EXECUTE FUNCTION forbid_revision_rewrite();

CREATE FUNCTION host03_verified(q "Question") RETURNS boolean LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
 meta jsonb := q.editorial->'international';
 fields text[];
 answers text[];
 options jsonb;
 actual bytea;
BEGIN
 SELECT array_agg(v ORDER BY o.position,n) FILTER (WHERE n<=2),
        jsonb_agg(jsonb_build_object('text',o.text,'correct',o."isCorrect") ORDER BY o.position) FILTER (WHERE n=1)
 INTO answers,options FROM "QuestionOption" o
 CROSS JOIN LATERAL unnest(ARRAY[o.text,o."isCorrect"::text]) WITH ORDINALITY AS item(v,n)
 WHERE o."questionId"=q.id;
 IF cardinality(answers) IS DISTINCT FROM 8 OR options IS DISTINCT FROM q.editorial->'solution'->'options'
   OR q.editorial->>'trial' IS DISTINCT FROM 'HOST-03' OR q."originalId" IS NOT NULL
   OR meta->'languageSpecific' NOT IN ('false'::jsonb,'true'::jsonb) THEN RETURN false; END IF;
 fields := ARRAY[(SELECT slug FROM "Category" WHERE id=q."categoryId"),q.language::text,q.difficulty::text,q.text,q.explanation,
    coalesce(q.editorial->'currency'->>'nextReview','-'),coalesce(q.editorial->'currency'->>'validUntil','-'),
    meta->>'canonicalId',meta->>'languageSpecific'] ||
    ARRAY(SELECT jsonb_array_elements_text(meta->'answerIds')) || answers;
 IF cardinality(fields) <> 21 OR EXISTS (SELECT 1 FROM unnest(fields) f WHERE f IS NULL OR strpos(f,chr(31))>0) THEN RETURN false; END IF;
 actual:=sha256(convert_to(array_to_string(fields,chr(31)),'UTF8'));
 RETURN q."contentKey"='host03.' || encode(actual,'hex') AND q."contentDigest"=encode(actual,'hex')
   AND EXISTS (SELECT 1 FROM "TrialFingerprint" WHERE digest=actual)
   AND EXISTS (SELECT 1 FROM "AdminAuditEvent" WHERE resource='trial-snapshot' AND "resourceId"='HOST-03'
     AND action='host03-trial' AND result='SUCCEEDED' AND details->>'root'='bb1111cccfa288c7325ea098ad1a7832ca97a6fe39526d3f98f3fc5c6c8343a6');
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
      AND NEW.type='MULTIPLE_CHOICE' AND NEW.version=1
      AND NEW."contentRevision" IS NOT DISTINCT FROM 1 AND NEW."contentQuestionVersion" IS NOT DISTINCT FROM 1
      AND NEW."authorId" IS NULL AND NEW."editorId" IS NULL
      AND coalesce(NEW."contentKey",'') LIKE 'host03.%' AND host03_verified(NEW) IS TRUE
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
