CREATE TABLE "QuestionCanonicalAlias" (
    "questionId" uuid NOT NULL REFERENCES "Question"(id) ON DELETE RESTRICT,
    version integer NOT NULL CHECK (version > 0),
    "canonicalId" uuid NOT NULL REFERENCES "CanonicalAnswerSet"(id) ON DELETE RESTRICT,
    PRIMARY KEY ("questionId", version)
);
