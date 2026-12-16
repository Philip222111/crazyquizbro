-- Existing privacy settings stay in force. Public profiles have already opted in.
ALTER TABLE "UserSettings" ADD COLUMN "visibilityChosen" BOOLEAN NOT NULL DEFAULT false;
UPDATE "UserSettings" SET "visibilityChosen" = true WHERE "profileVisibility" = 'PUBLIC';
