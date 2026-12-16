CREATE TABLE "QuizshowExposure" (
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "canonical" UUID NOT NULL,
  "seenAt" TIMESTAMPTZ(3) NOT NULL,
  PRIMARY KEY ("userId", "canonical")
);
