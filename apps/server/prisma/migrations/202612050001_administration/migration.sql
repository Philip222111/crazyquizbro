BEGIN;
ALTER TABLE "User" ADD COLUMN "suspendedUntil" timestamptz(3);
ALTER TABLE "Category" ADD COLUMN "archivedAt" timestamptz(3);
CREATE INDEX "User_status_suspendedUntil_idx" ON "User"(status,"suspendedUntil");
CREATE INDEX "User_createdAt_id_idx" ON "User"("createdAt",id);
CREATE TABLE "AdminAuditEvent" (
 id uuid PRIMARY KEY, "actorId" uuid REFERENCES "User"(id) ON DELETE RESTRICT,
 action varchar(48) NOT NULL, resource varchar(32) NOT NULL, "resourceId" varchar(100) NOT NULL,
 reason varchar(400) NOT NULL, "requestId" uuid, "createdAt" timestamptz(3) NOT NULL DEFAULT now());
CREATE INDEX "AdminAuditEvent_createdAt_id_idx" ON "AdminAuditEvent"("createdAt",id);
CREATE INDEX "AdminAuditEvent_resource_resourceId_createdAt_idx" ON "AdminAuditEvent"(resource,"resourceId","createdAt");
CREATE INDEX "AdminAuditEvent_actorId_createdAt_idx" ON "AdminAuditEvent"("actorId","createdAt");
CREATE TABLE "ProfileReport" (id uuid PRIMARY KEY,"targetId" uuid NOT NULL REFERENCES "User"(id) ON DELETE RESTRICT,
 "reporterId" uuid NOT NULL REFERENCES "User"(id) ON DELETE RESTRICT,
 "assigneeId" uuid REFERENCES "User"(id) ON DELETE RESTRICT,reason varchar(32) NOT NULL,detail varchar(400) NOT NULL,
 status varchar(16) NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN','ASSIGNED','RESOLVED','REJECTED')),
 priority integer NOT NULL DEFAULT 0 CHECK(priority BETWEEN 0 AND 2),decision varchar(400),
 "createdAt" timestamptz(3) NOT NULL DEFAULT now(),"updatedAt" timestamptz(3) NOT NULL,
 CHECK ("targetId" <> "reporterId"));
CREATE UNIQUE INDEX report_open_once ON "ProfileReport"("targetId","reporterId") WHERE status IN ('OPEN','ASSIGNED');
CREATE INDEX "ProfileReport_status_priority_createdAt_idx" ON "ProfileReport"(status,priority,"createdAt");
CREATE TABLE "PlatformControl" (id integer PRIMARY KEY CHECK(id=1), registrations boolean NOT NULL DEFAULT true,
 "publicProfiles" boolean NOT NULL DEFAULT true,maintenance boolean NOT NULL DEFAULT false,message varchar(400) NOT NULL DEFAULT '',until timestamptz(3));
INSERT INTO "PlatformControl"(id) VALUES (1);
CREATE TABLE "Announcement" (id uuid PRIMARY KEY,title varchar(100) NOT NULL,message varchar(600) NOT NULL,kind varchar(20) NOT NULL,
 priority integer NOT NULL DEFAULT 0 CHECK(priority BETWEEN 0 AND 2),status varchar(16) NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 "startsAt" timestamptz(3),"endsAt" timestamptz(3),"updatedAt" timestamptz(3) NOT NULL,CHECK("endsAt" > "startsAt"));
CREATE INDEX "Announcement_status_priority_idx" ON "Announcement"(status,priority);
COMMIT;
