ALTER TABLE "AdminAuditEvent" ADD COLUMN result varchar(12) NOT NULL DEFAULT 'SUCCEEDED'
  CHECK (result IN ('SUCCEEDED','REJECTED','FAILED'));
ALTER TABLE "AdminAuditEvent" ADD COLUMN details jsonb;
CREATE INDEX "AdminAuditEvent_result_createdAt_idx" ON "AdminAuditEvent"(result,"createdAt");
