ALTER TABLE "UserSettings"
  ADD COLUMN "trainingPresets" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD CONSTRAINT "UserSettings_trainingPresets_array"
    CHECK (CASE WHEN jsonb_typeof("trainingPresets") = 'array'
                THEN jsonb_array_length("trainingPresets") <= 12 ELSE FALSE END);
