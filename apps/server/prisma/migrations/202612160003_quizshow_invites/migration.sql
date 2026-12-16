CREATE TABLE "QuizshowInvite" (
  "roomId" UUID NOT NULL REFERENCES "QuizshowRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "hostId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY ("roomId", "userId"),
  CHECK ("hostId" <> "userId")
);
CREATE INDEX "QuizshowInvite_userId_idx" ON "QuizshowInvite"("userId");
CREATE INDEX "QuizshowInvite_hostId_idx" ON "QuizshowInvite"("hostId");
