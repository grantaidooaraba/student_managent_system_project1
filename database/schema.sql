-- CPEN 208 Project 2 database schema. Kept separate so the user's unstaged
-- empty sql.sql remains untouched.
CREATE SCHEMA IF NOT EXISTS academic;
CREATE SCHEMA IF NOT EXISTS finance;
CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE academic.students (
  student_id VARCHAR(50) PRIMARY KEY, first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL, email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(50), date_of_birth DATE, gender VARCHAR(20), address TEXT,
  enrollment_year INTEGER, level INTEGER CHECK (level IS NULL OR level IN (100,200,300,400)),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','graduated','suspended'))
);
CREATE TABLE academic.courses (
  course_id SERIAL PRIMARY KEY, course_code VARCHAR(20) NOT NULL UNIQUE,
  course_name VARCHAR(255) NOT NULL, credits INTEGER NOT NULL CHECK (credits > 0),
  level INTEGER CHECK (level IN (100,200,300,400))
);
CREATE TABLE academic.enrollments (
  enrollment_id SERIAL PRIMARY KEY, student_id VARCHAR(50) NOT NULL REFERENCES academic.students(student_id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES academic.courses(course_id) ON DELETE RESTRICT,
  academic_year VARCHAR(9) NOT NULL, semester VARCHAR(20) NOT NULL CHECK (semester IN ('First','Second','Summer')),
  enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE, grade VARCHAR(5),
  status VARCHAR(20) NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled','completed','withdrawn')),
  UNIQUE(student_id, course_id, academic_year, semester)
);
CREATE TABLE academic.lecturers (
  lecturer_id VARCHAR(50) PRIMARY KEY, first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL, email VARCHAR(255) NOT NULL UNIQUE, phone VARCHAR(50),
  title VARCHAR(50), department VARCHAR(100) NOT NULL DEFAULT 'Computer Engineering'
);
CREATE TABLE academic.lecturer_course_assignments (
  assignment_id SERIAL PRIMARY KEY, lecturer_id VARCHAR(50) NOT NULL REFERENCES academic.lecturers(lecturer_id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES academic.courses(course_id) ON DELETE CASCADE,
  academic_year VARCHAR(9) NOT NULL, semester VARCHAR(20) NOT NULL CHECK (semester IN ('First','Second','Summer')),
  role VARCHAR(20) NOT NULL DEFAULT 'primary' CHECK (role IN ('primary','co-lecturer')),
  UNIQUE(lecturer_id, course_id, academic_year, semester)
);
CREATE TABLE academic.teaching_assistants (
  ta_id VARCHAR(50) PRIMARY KEY, first_name VARCHAR(100) NOT NULL, last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE, phone VARCHAR(50)
);
CREATE TABLE academic.lecturer_ta_assignments (
  assignment_id SERIAL PRIMARY KEY, lecturer_id VARCHAR(50) NOT NULL REFERENCES academic.lecturers(lecturer_id) ON DELETE CASCADE,
  ta_id VARCHAR(50) NOT NULL REFERENCES academic.teaching_assistants(ta_id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES academic.courses(course_id) ON DELETE CASCADE,
  academic_year VARCHAR(9) NOT NULL, semester VARCHAR(20) NOT NULL CHECK (semester IN ('First','Second','Summer')),
  assigned_date DATE NOT NULL DEFAULT CURRENT_DATE, UNIQUE(lecturer_id, ta_id, course_id, academic_year, semester)
);
CREATE TABLE finance.fee_types (
  fee_type_id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, description TEXT,
  default_amount NUMERIC(12,2) NOT NULL CHECK (default_amount >= 0)
);
CREATE TABLE finance.fee_charges (
  charge_id SERIAL PRIMARY KEY, student_id VARCHAR(50) NOT NULL REFERENCES academic.students(student_id) ON DELETE CASCADE,
  fee_type_id INTEGER NOT NULL REFERENCES finance.fee_types(fee_type_id) ON DELETE RESTRICT,
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0), academic_year VARCHAR(9) NOT NULL,
  semester VARCHAR(20) NOT NULL CHECK (semester IN ('First','Second','Summer')), due_date DATE, description TEXT
);
CREATE TABLE finance.fee_payments (
  payment_id SERIAL PRIMARY KEY, student_id VARCHAR(50) NOT NULL REFERENCES academic.students(student_id) ON DELETE CASCADE,
  charge_id INTEGER REFERENCES finance.fee_charges(charge_id) ON DELETE SET NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0), payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('cash','bank_transfer','mobile_money')),
  reference_number VARCHAR(100)
);
CREATE TABLE auth.users (
  user_id SERIAL PRIMARY KEY, email VARCHAR(255) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(200) NOT NULL, role VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('student','lecturer','admin')),
  student_id VARCHAR(50) REFERENCES academic.students(student_id) ON DELETE SET NULL,
  lecturer_id VARCHAR(50) REFERENCES academic.lecturers(lecturer_id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_enrollments_student ON academic.enrollments(student_id);
CREATE INDEX idx_enrollments_course ON academic.enrollments(course_id);
CREATE INDEX idx_fee_charges_student ON finance.fee_charges(student_id);
CREATE INDEX idx_fee_payments_student ON finance.fee_payments(student_id);
CREATE INDEX idx_lca_lecturer ON academic.lecturer_course_assignments(lecturer_id);
CREATE INDEX idx_lta_lecturer ON academic.lecturer_ta_assignments(lecturer_id);
