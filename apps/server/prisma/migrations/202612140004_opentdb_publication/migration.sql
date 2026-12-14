-- Local source-specific provisioning with immutable version evidence.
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
      AND (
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
      )
    )
  ) THEN
    RAISE EXCEPTION 'Publication requires a versioned independent or authorized local review' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
