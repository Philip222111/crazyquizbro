CREATE TABLE "UsernameClaim" (
  key TEXT PRIMARY KEY, "userId" UUID REFERENCES "User"(id) ON DELETE SET NULL,
  name TEXT, "claimedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "UsernameClaim_userId_idx" ON "UsernameClaim"("userId");
INSERT INTO "UsernameClaim"(key,"userId",name,"claimedAt")
SELECT encode(sha256(convert_to(lower(username),'UTF8')),'hex'),id,username,"createdAt" FROM "User";
CREATE FUNCTION claim_username() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status <> 'ANONYMIZED' AND (TG_OP = 'INSERT' OR NEW.username IS DISTINCT FROM OLD.username) THEN
    INSERT INTO "UsernameClaim"(key,"userId",name)
    VALUES (encode(sha256(convert_to(lower(NEW.username),'UTF8')),'hex'),NEW.id,NEW.username);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER claim_username AFTER INSERT OR UPDATE OF username ON "User"
FOR EACH ROW EXECUTE FUNCTION claim_username();

CREATE TABLE "PendingEmailChange" (
  "userId" UUID PRIMARY KEY REFERENCES "User"(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL, "tokenHash" TEXT UNIQUE NOT NULL,
  "sessionId" UUID NOT NULL REFERENCES "AuthenticationSession"(id) ON DELETE CASCADE, "expiresAt" TIMESTAMPTZ(3) NOT NULL
);
