-- QL2-T. These are additional playtest drafts, not editorial approvals.
BEGIN;

CREATE TABLE "QL2TrialFingerprint" (digest bytea PRIMARY KEY CHECK (octet_length(digest)=32));
CREATE FUNCTION ql2_trial_manifest() RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
 SELECT '{
   "manifestHash":"b437363233a6440db87ab2761c8472fbabf43d26c3ca8472d98f6e13f21f64dc",
   "root":"df1b6a80779ef8e2fd1f30890c10a69e73bbeca2695b2c1e749003be3a8e7232",
   "locales":["de","en","es","fr","it","pt"],"versions":17616
 }'::jsonb
$$;

CREATE UNIQUE INDEX ql2_trial_once ON "AdminAuditEvent" ("resourceId")
 WHERE resource='trial-snapshot' AND "resourceId"='QL2-T' AND action='ql2-trial' AND result='SUCCEEDED';
CREATE TRIGGER ql2_trial_audit_immutable BEFORE UPDATE OR DELETE ON "AdminAuditEvent"
 FOR EACH ROW WHEN (OLD.resource='trial-snapshot' AND OLD."resourceId"='QL2-T' AND
                    OLD.action='ql2-trial' AND OLD.result='SUCCEEDED')
 EXECUTE FUNCTION forbid_revision_rewrite();
CREATE FUNCTION ql2_trial_audited() RETURNS boolean LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
 SELECT EXISTS (SELECT 1 FROM "AdminAuditEvent" WHERE resource='trial-snapshot'
   AND "resourceId"='QL2-T' AND action='ql2-trial' AND result='SUCCEEDED'
   AND details=ql2_trial_manifest())
$$;

CREATE FUNCTION check_ql2_trial_batch() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE total integer; root text;
BEGIN
 SELECT count(*),encode(sha256(convert_to(string_agg(encode(digest,'hex'),'' ORDER BY digest),'UTF8')),'hex')
   INTO total,root FROM incoming;
 IF total<>17616 OR root IS DISTINCT FROM (ql2_trial_manifest()->>'root') OR NOT ql2_trial_audited() THEN
   RAISE EXCEPTION 'Unrecognized QL2-T batch' USING ERRCODE='23514';
 END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER ql2_trial_batch AFTER INSERT ON "QL2TrialFingerprint" REFERENCING NEW TABLE AS incoming
 FOR EACH STATEMENT EXECUTE FUNCTION check_ql2_trial_batch();
CREATE TRIGGER ql2_trial_immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON "QL2TrialFingerprint"
 FOR EACH STATEMENT EXECUTE FUNCTION forbid_revision_rewrite();

-- Validate the full envelope at INSERT, before child options are created.
CREATE FUNCTION ql2_trial_payload(q "Question") RETURNS boolean LANGUAGE plpgsql STABLE SET search_path FROM CURRENT AS $$
DECLARE
 meta jsonb := q.editorial->'international';
 opts jsonb := q.editorial#>'{solution,options}';
 ids text[];
 fields text[];
 actual bytea;
BEGIN
 IF q.origin IS DISTINCT FROM 'IMPORTED' OR q.type<>'MULTIPLE_CHOICE' OR q.version<>1
   OR q."contentRevision" IS DISTINCT FROM 1 OR q."contentQuestionVersion" IS DISTINCT FROM 1
   OR q."originalId" IS NOT NULL OR q."developmentKey" IS NOT NULL OR q."normalizedKey" IS NOT NULL
   OR q."authorId" IS NOT NULL OR q."editorId" IS NOT NULL OR q."reviewedAt" IS NOT NULL
   OR jsonb_typeof(meta->'answerIds') IS DISTINCT FROM 'array'
   OR jsonb_typeof(opts) IS DISTINCT FROM 'array' THEN RETURN false; END IF;

 ids := ARRAY(SELECT jsonb_array_elements_text(meta->'answerIds'));
 IF cardinality(ids)<>4 OR jsonb_array_length(opts)<>4
   OR EXISTS (SELECT 1 FROM jsonb_array_elements(opts) AS o(opt)
     WHERE jsonb_typeof(opt->'correct') IS DISTINCT FROM 'boolean'
        OR opt IS DISTINCT FROM jsonb_build_object('text',opt->>'text','correct',opt->'correct'))
   OR q.editorial IS DISTINCT FROM jsonb_build_object(
     'trial','QL2-T','review','PENDING',
     'sources',jsonb_build_array(jsonb_build_object('status','CHECKED','title','QL2-T manifest SHA-256',
       'digest',ql2_trial_manifest()->>'manifestHash')),
     'international',jsonb_build_object('canonicalId',meta->>'canonicalId','answerIds',ids,'languageSpecific',false),
     'solution',jsonb_build_object('format','MULTIPLE_CHOICE','options',opts))
 THEN RETURN false; END IF;

 -- Same ordered fields as HOST-03, with a separate namespace and no currency fields.
 fields := ARRAY['QL2-T',(SELECT slug FROM "Category" WHERE id=q."categoryId"),q.language::text,
   q.difficulty::text,q.text,q.explanation,'-','-',meta->>'canonicalId','false'] || ids ||
   ARRAY(SELECT v FROM jsonb_array_elements(opts) WITH ORDINALITY AS o(opt,pos)
     CROSS JOIN LATERAL unnest(ARRAY[opt->>'text',opt->>'correct']) WITH ORDINALITY AS item(v,n)
     ORDER BY pos,n);
 IF cardinality(fields)<>22 OR EXISTS (SELECT 1 FROM unnest(fields) f WHERE f IS NULL OR f='' OR strpos(f,chr(31))>0)
 THEN RETURN false; END IF;
 actual := sha256(convert_to(array_to_string(fields,chr(31)),'UTF8'));
 RETURN q."contentKey" IS NOT DISTINCT FROM ('ql2trial.'||encode(actual,'hex'))
   AND q."contentDigest" IS NOT DISTINCT FROM encode(actual,'hex')
   AND EXISTS (SELECT 1 FROM "QL2TrialFingerprint" WHERE digest=actual)
   AND ql2_trial_audited();
END $$;

-- Publication also requires the exact persisted options, including position and solution.
CREATE FUNCTION ql2_trial_verified(q "Question") RETURNS boolean LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
 SELECT ql2_trial_payload($1) IS TRUE AND (
   SELECT count(*)=4 AND min(o.position)=0 AND max(o.position)=3
     AND count(*) FILTER (WHERE o."isCorrect")=1
     AND jsonb_agg(jsonb_build_object('text',o.text,'correct',o."isCorrect") ORDER BY o.position)
       IS NOT DISTINCT FROM (($1).editorial#>'{solution,options}')
   FROM "QuestionOption" o WHERE o."questionId"=($1).id)
$$;

CREATE TRIGGER ql2_trial_keep BEFORE DELETE ON "Question"
 FOR EACH ROW WHEN (OLD."contentKey" LIKE 'ql2trial.%') EXECUTE FUNCTION forbid_revision_rewrite();

-- Keep all existing ownership, publication and prior trial checks intact.
CREATE OR REPLACE FUNCTION guard_editorial_question() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  IF NEW."contentKey" LIKE 'ql2trial.%' OR NEW.editorial->>'trial'='QL2-T'
     OR (TG_OP='UPDATE' AND OLD."contentKey" LIKE 'ql2trial.%') THEN
    IF TG_OP='INSERT' THEN
      IF NEW.status='DRAFT' AND NEW."publishedVersion" IS NULL AND ql2_trial_payload(NEW) IS TRUE THEN
        RETURN NEW;
      END IF;
    ELSIF OLD."contentKey" LIKE 'ql2trial.%' AND
      (to_jsonb(NEW)-'status'-'publishedVersion'-'updatedAt')=(to_jsonb(OLD)-'status'-'publishedVersion'-'updatedAt') THEN
      IF OLD.status='DRAFT' AND NEW.status='PUBLISHED' AND NEW."publishedVersion"=1
         AND ql2_trial_verified(NEW) IS TRUE THEN RETURN NEW; END IF;
      IF OLD.status='PUBLISHED' AND NEW.status='ARCHIVED' AND
         (NEW."publishedVersion" IS NULL OR NEW."publishedVersion"=1) THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Invalid QL2-T trial publication or modification' USING ERRCODE='23514';
  END IF;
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

COMMIT;
