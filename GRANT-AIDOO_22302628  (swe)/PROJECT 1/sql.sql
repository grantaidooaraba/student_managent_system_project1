-- =============================================================================
-- student_management_proj1 — DDL (schemas + tables)
-- Applied to live PostgreSQL AND kept as the submission create script.
-- =============================================================================

-- Remove early stub tables (empty) so we use the normalized schemas instead
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.courses CASCADE;

CREATE SCHEMA IF NOT EXISTS academic;
CREATE SCHEMA IF NOT EXISTS finance;
CREATE SCHEMA IF NOT EXISTS auth;

-- ---------------------------------------------------------------------------
-- academic.students — student personal information
-- student_id is the real student number (business key), not a separate column
-- ---------------------------------------------------------------------------
CREATE TABLE academic.students (
    student_id      VARCHAR(50) PRIMARY KEY,          -- e.g. 22302628
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    phone           VARCHAR(50),
    date_of_birth   DATE,
    gender          VARCHAR(20),
    address         TEXT,
    enrollment_year INTEGER,
    -- Academic level: student may only enroll in courses of this level
    level           INTEGER CHECK (level IS NULL OR level IN (100, 200, 300, 400)),
    status          VARCHAR(20) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'graduated', 'suspended'))
);

-- ---------------------------------------------------------------------------
-- academic.courses — course catalog (no description; dept is Comp Engineering)
-- ---------------------------------------------------------------------------
CREATE TABLE academic.courses (
    course_id     SERIAL PRIMARY KEY,
    course_code   VARCHAR(20) NOT NULL UNIQUE,        -- e.g. SWE301
    course_name   VARCHAR(255) NOT NULL,
    credits       INTEGER NOT NULL CHECK (credits > 0),
    level         INTEGER CHECK (level IN (100, 200, 300, 400))
);

-- ---------------------------------------------------------------------------
-- academic.enrollments — student ↔ course (M:N)
-- ---------------------------------------------------------------------------
CREATE TABLE academic.enrollments (
    enrollment_id   SERIAL PRIMARY KEY,
    student_id      VARCHAR(50) NOT NULL
                    REFERENCES academic.students (student_id) ON DELETE CASCADE,
    course_id       INTEGER NOT NULL
                    REFERENCES academic.courses (course_id) ON DELETE RESTRICT,
    academic_year   VARCHAR(9) NOT NULL,              -- e.g. 2025/2026
    semester        VARCHAR(20) NOT NULL
                    CHECK (semester IN ('First', 'Second', 'Summer')),
    enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    grade           VARCHAR(5),                       -- nullable until graded
    status          VARCHAR(20) NOT NULL DEFAULT 'enrolled'
                    CHECK (status IN ('enrolled', 'completed', 'withdrawn')),
    UNIQUE (student_id, course_id, academic_year, semester)
);

-- ---------------------------------------------------------------------------
-- academic.lecturers — lecturer_id is the staff code (one ID field only)
-- ---------------------------------------------------------------------------
CREATE TABLE academic.lecturers (
    lecturer_id  VARCHAR(50) PRIMARY KEY,             -- e.g. LEC001
    first_name   VARCHAR(100) NOT NULL,
    last_name    VARCHAR(100) NOT NULL,
    email        VARCHAR(255) NOT NULL UNIQUE,
    phone        VARCHAR(50),
    title        VARCHAR(50),                         -- Dr, Mr, Mrs, Prof
    department   VARCHAR(100) NOT NULL DEFAULT 'Computer Engineering'
);

-- ---------------------------------------------------------------------------
-- academic.lecturer_course_assignments — lectures → course assignment (M:N)
-- ---------------------------------------------------------------------------
CREATE TABLE academic.lecturer_course_assignments (
    assignment_id SERIAL PRIMARY KEY,
    lecturer_id   VARCHAR(50) NOT NULL
                  REFERENCES academic.lecturers (lecturer_id) ON DELETE CASCADE,
    course_id     INTEGER NOT NULL
                  REFERENCES academic.courses (course_id) ON DELETE CASCADE,
    academic_year VARCHAR(9) NOT NULL,
    semester      VARCHAR(20) NOT NULL
                  CHECK (semester IN ('First', 'Second', 'Summer')),
    role          VARCHAR(20) NOT NULL DEFAULT 'primary'
                  CHECK (role IN ('primary', 'co-lecturer')),
    UNIQUE (lecturer_id, course_id, academic_year, semester)
);

-- ---------------------------------------------------------------------------
-- academic.teaching_assistants — TAs are NOT students (standalone people)
-- ta_id is the only identifier (e.g. TA001)
-- ---------------------------------------------------------------------------
CREATE TABLE academic.teaching_assistants (
    ta_id      VARCHAR(50) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    phone      VARCHAR(50)
);

-- ---------------------------------------------------------------------------
-- academic.lecturer_ta_assignments — lectures → TA assignment (M:N)
-- Scoped by course + semester so we know which offering they assist on
-- ---------------------------------------------------------------------------
CREATE TABLE academic.lecturer_ta_assignments (
    assignment_id SERIAL PRIMARY KEY,
    lecturer_id   VARCHAR(50) NOT NULL
                  REFERENCES academic.lecturers (lecturer_id) ON DELETE CASCADE,
    ta_id         VARCHAR(50) NOT NULL
                  REFERENCES academic.teaching_assistants (ta_id) ON DELETE CASCADE,
    course_id     INTEGER NOT NULL
                  REFERENCES academic.courses (course_id) ON DELETE CASCADE,
    academic_year VARCHAR(9) NOT NULL,
    semester      VARCHAR(20) NOT NULL
                  CHECK (semester IN ('First', 'Second', 'Summer')),
    assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
    UNIQUE (lecturer_id, ta_id, course_id, academic_year, semester)
);

-- ---------------------------------------------------------------------------
-- finance.fee_types — lookup so fee names are not repeated on every charge
-- ---------------------------------------------------------------------------
CREATE TABLE finance.fee_types (
    fee_type_id    SERIAL PRIMARY KEY,
    name           VARCHAR(100) NOT NULL UNIQUE,
    description    TEXT,
    default_amount NUMERIC(12, 2) NOT NULL CHECK (default_amount >= 0)
);

-- ---------------------------------------------------------------------------
-- finance.fee_charges — what each student owes
-- ---------------------------------------------------------------------------
CREATE TABLE finance.fee_charges (
    charge_id     SERIAL PRIMARY KEY,
    student_id    VARCHAR(50) NOT NULL
                  REFERENCES academic.students (student_id) ON DELETE CASCADE,
    fee_type_id   INTEGER NOT NULL
                  REFERENCES finance.fee_types (fee_type_id) ON DELETE RESTRICT,
    amount        NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    academic_year VARCHAR(9) NOT NULL,
    semester      VARCHAR(20) NOT NULL
                  CHECK (semester IN ('First', 'Second', 'Summer')),
    due_date      DATE,
    description   TEXT
);

-- ---------------------------------------------------------------------------
-- finance.fee_payments — student fee payments
-- ---------------------------------------------------------------------------
CREATE TABLE finance.fee_payments (
    payment_id      SERIAL PRIMARY KEY,
    student_id      VARCHAR(50) NOT NULL
                    REFERENCES academic.students (student_id) ON DELETE CASCADE,
    charge_id       INTEGER
                    REFERENCES finance.fee_charges (charge_id) ON DELETE SET NULL,
    amount          NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    payment_date    DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_method  VARCHAR(30) NOT NULL
                    CHECK (payment_method IN ('cash', 'bank_transfer', 'mobile_money')),
    reference_number VARCHAR(100)
);

-- ---------------------------------------------------------------------------
-- auth.users — Next.js login / register
-- ---------------------------------------------------------------------------
CREATE TABLE auth.users (
    user_id       SERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(200) NOT NULL,
    -- Three roles: student | lecturer | admin (management)
    role          VARCHAR(20) NOT NULL DEFAULT 'student'
                  CHECK (role IN ('student', 'lecturer', 'admin')),
    student_id    VARCHAR(50)
                  REFERENCES academic.students (student_id) ON DELETE SET NULL,
    lecturer_id   VARCHAR(50)
                  REFERENCES academic.lecturers (lecturer_id) ON DELETE SET NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful indexes for lookups used by the app / outstanding-fees function
CREATE INDEX idx_enrollments_student ON academic.enrollments (student_id);
CREATE INDEX idx_enrollments_course ON academic.enrollments (course_id);
CREATE INDEX idx_fee_charges_student ON finance.fee_charges (student_id);
CREATE INDEX idx_fee_payments_student ON finance.fee_payments (student_id);
CREATE INDEX idx_lca_lecturer ON academic.lecturer_course_assignments (lecturer_id);
CREATE INDEX idx_lta_lecturer ON academic.lecturer_ta_assignments (lecturer_id);
