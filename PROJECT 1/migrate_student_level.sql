-- Add academic level to students (100 / 200 / 300 / 400)
ALTER TABLE academic.students
  ADD COLUMN IF NOT EXISTS level INTEGER
  CHECK (level IS NULL OR level IN (100, 200, 300, 400));

-- Seed existing class students with levels matching their sample courses
UPDATE academic.students SET level = 100 WHERE student_id IN ('22302628', '22302629', '22302632') AND level IS NULL;
UPDATE academic.students SET level = 200 WHERE student_id IN ('22302631', '22302635') AND level IS NULL;
UPDATE academic.students SET level = 300 WHERE student_id IN ('22302630', '22302633', '22302634') AND level IS NULL;
