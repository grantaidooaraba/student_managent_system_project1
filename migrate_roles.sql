-- =============================================================================
-- Migration: three roles (student | lecturer | admin)
-- =============================================================================

ALTER TABLE auth.users DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE auth.users
  ADD COLUMN IF NOT EXISTS lecturer_id VARCHAR(50)
    REFERENCES academic.lecturers (lecturer_id) ON DELETE SET NULL;

ALTER TABLE auth.users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('student', 'lecturer', 'admin'));
