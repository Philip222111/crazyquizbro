CREATE TABLE "QuestionCoverageTarget" (
  "categoryId" uuid NOT NULL REFERENCES "Category"(id) ON DELETE RESTRICT,
  difficulty "Difficulty" NOT NULL,
  target integer NOT NULL CHECK (target BETWEEN 0 AND 10000),
  "updatedAt" timestamptz(3) NOT NULL,
  PRIMARY KEY ("categoryId",difficulty)
);
