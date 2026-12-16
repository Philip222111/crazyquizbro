-- Only the two approved snapshots may populate the test allowlist.
CREATE OR REPLACE FUNCTION check_trial_batch() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
  total integer;
  root text;
BEGIN
  SELECT count(*), encode(sha256(convert_to(string_agg(encode(digest,'hex'),'' ORDER BY digest),'UTF8')),'hex')
    INTO total,root FROM incoming;
  IF NOT (
    (total=144000 AND root='bb1111cccfa288c7325ea098ad1a7832ca97a6fe39526d3f98f3fc5c6c8343a6') OR
    (total=105 AND root='d7c070ee67b74ba1acbd88f7d066c53fe645e10437e4bdf7ebcc67fd51846fd9'
      AND EXISTS (SELECT 1 FROM "AdminAuditEvent" WHERE resource='trial-snapshot'
        AND "resourceId"='HOST-03-DE' AND action='host03-trial' AND result='SUCCEEDED'
        AND details->>'root'=root))
  ) THEN
    RAISE EXCEPTION 'Unrecognized trial batch' USING ERRCODE='23514';
  END IF;
  RETURN NULL;
END $$;
