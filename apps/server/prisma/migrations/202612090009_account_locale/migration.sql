-- Existing accounts retain their stored language.
ALTER TABLE "UserSettings" ALTER COLUMN language SET DEFAULT 'en';
