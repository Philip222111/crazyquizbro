CREATE TABLE "CoinEntry" (
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "reference" VARCHAR(96) NOT NULL,
  "amount" INTEGER NOT NULL CHECK (("amount" > 0 AND ("reference" LIKE 'game:%' OR "reference" LIKE 'show:%')) OR ("amount" < 0 AND "reference" LIKE 'item:%')),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("userId","reference")
);
CREATE TABLE "Equipment" (
  "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "slot" VARCHAR(32) NOT NULL,
  "item" VARCHAR(64) NOT NULL,
  PRIMARY KEY ("userId","slot")
);
