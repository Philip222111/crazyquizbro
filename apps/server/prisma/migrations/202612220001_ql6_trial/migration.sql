-- QL6-T. The complete set for each world is pinned independently.
-- The product remains a public playtest. No editorial vote is created.
BEGIN;

CREATE INDEX question_source_reference ON "Question" ("originalId") WHERE "originalId" IS NOT NULL;
CREATE TABLE ql6_archive (
  world text PRIMARY KEY, previous bytea NOT NULL,
  original_hash text NOT NULL CHECK(length(original_hash)=64),
  archive_hash text NOT NULL CHECK(archive_hash=encode(sha256(previous),'hex')),
  release_hash text NOT NULL, saved_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ql6_fingerprint (
  digest bytea PRIMARY KEY CHECK(octet_length(digest)=32),
  world text NOT NULL REFERENCES ql6_archive(world)
);
CREATE FUNCTION ql6_root(w text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
 SELECT ('{
  "geografie": "ea3c4f12a8544f1d83ef163a44ae500c369e3507c2bdf27047df86a7d1a23a27",
  "geschichte": "19229083922ee2e601f616a30510650a124d69d0fd04f4735ab74d4e97b874c2",
  "wissenschaft": "4abe7ed7d45326ea5f4c5729e25ecaff0063aa467edd4af174334bcea89a859e",
  "mathematik": "9eef45646a9df559e3699a09e22a6db8e3ffd0acd86cda78daa1c0e6dc7b3412",
  "sport": "bf50733a1066bdf6f26ce4830c1a387049229860c9cc8d6ad3ce69104fead831",
  "film-serien": "5b015214ce6fa5678668be3b45612846834228868069be79ce0373e08293ca56",
  "musik": "91b5465de60456fa4cf46ecfe73ae36ce6a405092b38ed6ece89ca07092df3df",
  "technologie": "e20730bf69114a301408994345fb1430d5f76728e57d8000b5688000ca3d1f01",
  "weltraum": "c1a0b8d0ccf2eedce71c97ef0b53745990d5d4e67efd3fb15d8d86fac9140117",
  "natur-tiere": "427115312ac5690eabb0bfb9af62dbd93719928f3f24d14559ccfe718f1d5910",
  "literatur": "65304644791980fec5dffdbe757ccb728271043423db8b4836fcc09c5030b7d8",
  "sprachen": "1635bf1f031776ac7a0d28fbe1d4f9103bd9d34dbfbdf6d1f59fb2fa85bd07ae",
  "gaming": "110943dba9893979f6df079e415819ad5d3355be96225c05fb7a6075abf16f11",
  "wirtschaft": "075c39a91af2cd13247ce183ed87ff4d7f9de33807933bda242291af7c60cf3d",
  "politik": "64432566ef7dd1e40e58c07444f2614a55ca16a50d32b13ac902bb6051c88878",
  "psychologie": "45a16fbab36e6dfd6a12055d3caaa47990a7123f1039f2f4aaada99a34ea5142",
  "essen-trinken": "c0e3b29bc3749cb0a70ede3fb2feb5bb3894b6b96313003eec8666eb5e3d1bf9",
  "kunst-kultur": "9fb1663cd16175f4a82ab35adc9b125fdf022785feb8f1a6e80a8cfdf091dd09",
  "medizin": "311b0a3144e7896fabef345c1e16faa174f3507c4f06c9e8b2ff47cdad39e9ed",
  "logik-raetsel": "ba3598561cf99c54bd3451a64ec8d7b04415d2a30a82459447808de028421b16",
  "aktualitaet": "88fc3a4238be40d429d613e948dd9d3a8e9576b5f7af38bb0791d75321472dea",
  "handwerk": "234dc61646e17b60de98277cb217c73ccec64c2bc577d9f4a215281f835e8e68",
  "kuriositaeten": "92840349044e860877efba52552e8e1a4fc0b90a34b2307126fb58f1fdeeb713",
  "mystery": "439f1d58f8f71bbd9ee195fac1757d13e744b62263adee916e8b9c8ce183783c"
}'::jsonb)->>w
$$;
CREATE UNIQUE INDEX ql6_once ON "AdminAuditEvent" (action,"resourceId")
 WHERE resource='trial-snapshot' AND action IN ('ql6-trial','ql6-revert') AND result='SUCCEEDED';
CREATE TRIGGER ql6_audit_keep BEFORE UPDATE OR DELETE ON "AdminAuditEvent"
 FOR EACH ROW WHEN (OLD.resource='trial-snapshot' AND OLD.action IN ('ql6-trial','ql6-revert'))
 EXECUTE FUNCTION forbid_revision_rewrite();
CREATE TRIGGER ql6_archive_keep BEFORE UPDATE OR DELETE OR TRUNCATE ON ql6_archive
 FOR EACH STATEMENT EXECUTE FUNCTION forbid_revision_rewrite();
CREATE TRIGGER ql6_digest_keep BEFORE UPDATE OR DELETE OR TRUNCATE ON ql6_fingerprint
 FOR EACH STATEMENT EXECUTE FUNCTION forbid_revision_rewrite();
CREATE FUNCTION ql6_batch() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE w text; root text;
BEGIN
 SELECT min(world),encode(sha256(convert_to(string_agg(encode(digest,'hex'),'' ORDER BY digest),'UTF8')),'hex')
 INTO w,root FROM incoming;
 IF root IS NULL OR root IS DISTINCT FROM ql6_root(w)
 OR (SELECT count(*) FROM incoming WHERE world=w)<>6000
 OR (SELECT count(*) FROM incoming)<>6000
 OR NOT EXISTS (
    SELECT 1 FROM "AdminAuditEvent" a JOIN ql6_archive s ON s.world=w
    WHERE a.resource='trial-snapshot' AND a.action='ql6-trial' AND a.result='SUCCEEDED'
    AND a."resourceId"='QL6-T/'||w AND s.release_hash=root
    AND a.details->>'root'=root AND a.details->>'archive'=s.archive_hash
    AND a.details->>'original'=s.original_hash AND a.details->>'review'='PENDING'
 ) THEN RAISE EXCEPTION 'Unrecognized QL6 trial batch' USING ERRCODE='23514'; END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER ql6_pin AFTER INSERT ON ql6_fingerprint REFERENCING NEW TABLE AS incoming
 FOR EACH STATEMENT EXECUTE FUNCTION ql6_batch();

-- Validate the full envelope at INSERT, before child options are created.
CREATE FUNCTION ql6_payload(q "Question") RETURNS boolean LANGUAGE plpgsql STABLE SET search_path FROM CURRENT AS $$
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
     'trial','QL6-T','review','PENDING',
     'sources',jsonb_build_array(jsonb_build_object('status','CHECKED','title','QL6-T manifest SHA-256',
       'digest','73483162aedc7d786dde0ad78aba61b452010f1fc76e5e0d104d70d410c43d14')),
     'international',jsonb_build_object('canonicalId',meta->>'canonicalId','answerIds',ids,'languageSpecific',false),
     'solution',jsonb_build_object('format','MULTIPLE_CHOICE','options',opts))
 THEN RETURN false; END IF;

 -- Same ordered fields as HOST-03, with a separate namespace and no currency fields.
 fields := ARRAY['QL6-T',(SELECT slug FROM "Category" WHERE id=q."categoryId"),q.language::text,
   q.difficulty::text,q.text,q.explanation,'-','-',meta->>'canonicalId','false'] || ids ||
   ARRAY(SELECT v FROM jsonb_array_elements(opts) WITH ORDINALITY AS o(opt,pos)
     CROSS JOIN LATERAL unnest(ARRAY[opt->>'text',opt->>'correct']) WITH ORDINALITY AS item(v,n)
     ORDER BY pos,n);
 IF cardinality(fields)<>22 OR EXISTS (SELECT 1 FROM unnest(fields) f WHERE f IS NULL OR f='' OR strpos(f,chr(31))>0)
 THEN RETURN false; END IF;
 actual := sha256(convert_to(array_to_string(fields,chr(31)),'UTF8'));
 RETURN q."contentKey" IS NOT DISTINCT FROM ('ql6trial.'||encode(actual,'hex'))
   AND q."contentDigest" IS NOT DISTINCT FROM encode(actual,'hex')
   AND EXISTS (SELECT 1 FROM ql6_fingerprint WHERE digest=actual);
END $$;

-- Publication also requires the exact persisted options, including position and solution.
CREATE FUNCTION ql6_verified(q "Question") RETURNS boolean LANGUAGE sql STABLE SET search_path FROM CURRENT AS $$
 SELECT ql6_payload($1) IS TRUE AND (
   SELECT count(*)=4 AND min(o.position)=0 AND max(o.position)=3
     AND count(*) FILTER (WHERE o."isCorrect")=1
     AND jsonb_agg(jsonb_build_object('text',o.text,'correct',o."isCorrect") ORDER BY o.position)
       IS NOT DISTINCT FROM (($1).editorial#>'{solution,options}')
   FROM "QuestionOption" o WHERE o."questionId"=($1).id)
$$;

CREATE TRIGGER ql6_trial_keep BEFORE DELETE ON "Question"
 FOR EACH ROW WHEN (OLD."contentKey" LIKE 'ql6trial.%') EXECUTE FUNCTION forbid_revision_rewrite();

-- Keep all existing ownership, publication and prior trial checks intact.
CREATE OR REPLACE FUNCTION guard_editorial_question() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  IF NEW."contentKey" LIKE 'ql6trial.%' OR NEW.editorial->>'trial'='QL6-T'
     OR (TG_OP='UPDATE' AND OLD."contentKey" LIKE 'ql6trial.%') THEN
    IF TG_OP='INSERT' THEN
      IF NEW.status='DRAFT' AND NEW."publishedVersion" IS NULL AND ql6_payload(NEW) IS TRUE THEN
        RETURN NEW;
      END IF;
    ELSIF OLD."contentKey" LIKE 'ql6trial.%' AND
      (to_jsonb(NEW)-'status'-'publishedVersion'-'updatedAt')=(to_jsonb(OLD)-'status'-'publishedVersion'-'updatedAt') THEN
      IF OLD.status='DRAFT' AND NEW.status='PUBLISHED' AND NEW."publishedVersion"=1
         AND ql6_verified(NEW) IS TRUE THEN RETURN NEW; END IF;
      IF OLD.status='PUBLISHED' AND NEW.status='ARCHIVED' AND
         (NEW."publishedVersion" IS NULL OR NEW."publishedVersion"=1) THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Invalid QL6-T trial publication or modification' USING ERRCODE='23514';
  END IF;
  IF NEW."contentKey" LIKE 'ql2trial.%' OR NEW.editorial->>'trial'='QL2-T'
     OR (TG_OP='UPDATE' AND OLD."contentKey" LIKE 'ql2trial.%') THEN
    IF TG_OP='INSERT' THEN
      IF NEW.status='DRAFT' AND NEW."publishedVersion" IS NULL AND ql2_trial_payload(NEW) IS TRUE THEN
        RETURN NEW;
      END IF;
    ELSIF OLD."contentKey" LIKE 'ql2trial.%' AND
      (to_jsonb(NEW)-'status'-'publishedVersion'-'updatedAt')=(to_jsonb(OLD)-'status'-'publishedVersion'-'updatedAt') THEN
      -- Roll back a single archived QL2-T world only after validating its
      -- original fingerprint, exact active content and the reversion audit.
      IF OLD.status='ARCHIVED' AND NEW.status='PUBLISHED' AND NEW."publishedVersion"=1
         AND ql2_trial_verified(NEW) IS TRUE AND EXISTS (
            SELECT 1 FROM "Category" c JOIN "Category" w ON w.id=c."parentId"
              JOIN ql6_archive s ON s.world=w.slug
              JOIN "AdminAuditEvent" a ON a."resourceId"='QL6-T/'||w.slug
            WHERE c.id=NEW."categoryId" AND a.resource='trial-snapshot'
              AND a.action='ql6-revert' AND a.result='SUCCEEDED'
              AND a.details->>'archive'=s.archive_hash
              AND a.details->>'root'=ql6_root(w.slug)
         ) THEN RETURN NEW; END IF;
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
