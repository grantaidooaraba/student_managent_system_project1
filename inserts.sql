-- =============================================================================
-- Sample data for student_management_proj1
-- Computer Engineering class — Ghanaian names, fees in Ghana Cedis (GHS)
-- =============================================================================

TRUNCATE TABLE
    finance.fee_payments,
    finance.fee_charges,
    finance.fee_types,
    academic.lecturer_ta_assignments,
    academic.lecturer_course_assignments,
    academic.enrollments,
    academic.teaching_assistants,
    academic.lecturers,
    academic.courses,
    auth.users,
    academic.students
RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------------------
-- Students (student_id = real student number)
-- ---------------------------------------------------------------------------
INSERT INTO academic.students
    (student_id, first_name, last_name, email, phone, date_of_birth, gender, address, enrollment_year, level, status)
VALUES
    ('22302628', 'Kwame',  'Asante',  'kwame.asante@uni.edu',  '0244111001', '2004-03-12', 'Male',   'Accra',       2024, 100, 'active'),
    ('22302629', 'Ama',    'Boateng', 'ama.boateng@uni.edu',   '0244111002', '2003-11-05', 'Female', 'Kumasi',      2024, 100, 'active'),
    ('22302630', 'Kofi',   'Mensah',  'kofi.mensah@uni.edu',   '0554111003', '2004-07-21', 'Male',   'Cape Coast',  2024, 300, 'active'),
    ('22302631', 'Abena',  'Owusu',   'abena.owusu@uni.edu',   '0204111004', '2003-01-18', 'Female', 'Tema',        2024, 200, 'active'),
    ('22302632', 'Yaw',    'Adjei',   'yaw.adjei@uni.edu',     '0274111005', '2004-09-09', 'Male',   'Takoradi',    2024, 100, 'active'),
    ('22302633', 'Akosua', 'Darko',   'akosua.darko@uni.edu',  '0244111006', '2003-05-30', 'Female', 'Tamale',      2024, 300, 'active'),
    ('22302634', 'Kojo',   'Appiah',  'kojo.appiah@uni.edu',   '0504111007', '2004-02-14', 'Male',   'Ho',          2024, 300, 'active'),
    ('22302635', 'Efua',   'Addo',    'efua.addo@uni.edu',     '0264111008', '2003-08-22', 'Female', 'Sunyani',     2024, 200, 'active');

-- ---------------------------------------------------------------------------
-- Courses
-- ---------------------------------------------------------------------------
INSERT INTO academic.courses (course_code, course_name, credits, level)
VALUES
    ('SWE101', 'Introduction to Software Engineering', 3, 100),
    ('CSC201', 'Data Structures',                      3, 200),
    ('SWE301', 'Database Systems',                     3, 300),
    ('CPE302', 'Computer Networks',                    3, 300),
    ('SWE401', 'Software Project Management',          3, 400);

-- ---------------------------------------------------------------------------
-- Lecturers
-- ---------------------------------------------------------------------------
INSERT INTO academic.lecturers
    (lecturer_id, first_name, last_name, email, phone, title, department)
VALUES
    ('LEC001', 'Kwesi', 'Boateng', 'kwesi.boateng@uni.edu', '0245222001', 'Dr',   'Computer Engineering'),
    ('LEC002', 'Ama',   'Serwaa',  'ama.serwaa@uni.edu',    '0245222002', 'Dr',   'Computer Engineering'),
    ('LEC003', 'Kofi',  'Antwi',   'kofi.antwi@uni.edu',    '0245222003', 'Prof', 'Computer Engineering');

-- ---------------------------------------------------------------------------
-- Teaching assistants (NOT students)
-- ---------------------------------------------------------------------------
INSERT INTO academic.teaching_assistants (ta_id, first_name, last_name, email, phone)
VALUES
    ('TA001', 'Nana',  'Yaw',    'nana.yaw@uni.edu',    '0246333001'),
    ('TA002', 'Adwoa', 'Mensah', 'adwoa.mensah@uni.edu','0246333002'),
    ('TA003', 'Fiifi', 'Baidoo', 'fiifi.baidoo@uni.edu','0246333003');

-- ---------------------------------------------------------------------------
-- Course enrollments (First semester 2025/2026)
-- ---------------------------------------------------------------------------
INSERT INTO academic.enrollments
    (student_id, course_id, academic_year, semester, enrollment_date, grade, status)
VALUES
    ('22302628', 1, '2025/2026', 'First', '2025-09-01', NULL, 'enrolled'),
    ('22302628', 3, '2025/2026', 'First', '2025-09-01', NULL, 'enrolled'),
    ('22302629', 1, '2025/2026', 'First', '2025-09-01', NULL, 'enrolled'),
    ('22302629', 2, '2025/2026', 'First', '2025-09-01', NULL, 'enrolled'),
    ('22302630', 3, '2025/2026', 'First', '2025-09-02', NULL, 'enrolled'),
    ('22302630', 4, '2025/2026', 'First', '2025-09-02', NULL, 'enrolled'),
    ('22302631', 2, '2025/2026', 'First', '2025-09-02', NULL, 'enrolled'),
    ('22302631', 3, '2025/2026', 'First', '2025-09-02', NULL, 'enrolled'),
    ('22302632', 1, '2025/2026', 'First', '2025-09-03', NULL, 'enrolled'),
    ('22302632', 5, '2025/2026', 'First', '2025-09-03', NULL, 'enrolled'),
    ('22302633', 4, '2025/2026', 'First', '2025-09-03', NULL, 'enrolled'),
    ('22302634', 3, '2025/2026', 'First', '2025-09-04', NULL, 'enrolled'),
    ('22302634', 5, '2025/2026', 'First', '2025-09-04', NULL, 'enrolled'),
    ('22302635', 2, '2025/2026', 'First', '2025-09-04', NULL, 'enrolled'),
    ('22302635', 4, '2025/2026', 'First', '2025-09-04', NULL, 'enrolled');

-- ---------------------------------------------------------------------------
-- Lecturer → course assignments
-- ---------------------------------------------------------------------------
INSERT INTO academic.lecturer_course_assignments
    (lecturer_id, course_id, academic_year, semester, role)
VALUES
    ('LEC001', 1, '2025/2026', 'First', 'primary'),
    ('LEC001', 3, '2025/2026', 'First', 'primary'),
    ('LEC002', 2, '2025/2026', 'First', 'primary'),
    ('LEC002', 4, '2025/2026', 'First', 'primary'),
    ('LEC003', 5, '2025/2026', 'First', 'primary'),
    ('LEC003', 3, '2025/2026', 'First', 'co-lecturer');

-- ---------------------------------------------------------------------------
-- Lecturer → TA assignments
-- ---------------------------------------------------------------------------
INSERT INTO academic.lecturer_ta_assignments
    (lecturer_id, ta_id, course_id, academic_year, semester, assigned_date)
VALUES
    ('LEC001', 'TA001', 1, '2025/2026', 'First', '2025-08-20'),
    ('LEC001', 'TA002', 3, '2025/2026', 'First', '2025-08-20'),
    ('LEC002', 'TA003', 2, '2025/2026', 'First', '2025-08-21'),
    ('LEC002', 'TA001', 4, '2025/2026', 'First', '2025-08-21'),
    ('LEC003', 'TA002', 5, '2025/2026', 'First', '2025-08-22');

-- ---------------------------------------------------------------------------
-- Fee types (amounts in Ghana Cedis — GHS)
-- ---------------------------------------------------------------------------
INSERT INTO finance.fee_types (name, description, default_amount)
VALUES
    ('Tuition',      'Semester tuition fee',           3500.00),
    ('Registration', 'Registration / administrative',   500.00),
    ('Lab Fee',      'Computer lab access fee',         300.00);

-- ---------------------------------------------------------------------------
-- Fee charges (GHS)
-- ---------------------------------------------------------------------------
INSERT INTO finance.fee_charges
    (student_id, fee_type_id, amount, academic_year, semester, due_date, description)
VALUES
    ('22302628', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302628', 2,  500.00, '2025/2026', 'First', '2025-10-15', 'Registration'),
    ('22302628', 3,  300.00, '2025/2026', 'First', '2025-10-15', 'Lab Fee'),
    ('22302629', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302629', 2,  500.00, '2025/2026', 'First', '2025-10-15', 'Registration'),
    ('22302630', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302630', 2,  500.00, '2025/2026', 'First', '2025-10-15', 'Registration'),
    ('22302630', 3,  300.00, '2025/2026', 'First', '2025-10-15', 'Lab Fee'),
    ('22302631', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302631', 2,  500.00, '2025/2026', 'First', '2025-10-15', 'Registration'),
    ('22302632', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302632', 3,  300.00, '2025/2026', 'First', '2025-10-15', 'Lab Fee'),
    ('22302633', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302633', 2,  500.00, '2025/2026', 'First', '2025-10-15', 'Registration'),
    ('22302634', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302634', 2,  500.00, '2025/2026', 'First', '2025-10-15', 'Registration'),
    ('22302634', 3,  300.00, '2025/2026', 'First', '2025-10-15', 'Lab Fee'),
    ('22302635', 1, 3500.00, '2025/2026', 'First', '2025-10-15', 'Tuition First Sem'),
    ('22302635', 2,  500.00, '2025/2026', 'First', '2025-10-15', 'Registration');

-- ---------------------------------------------------------------------------
-- Payments (GHS) — mixed balances for demos
-- ---------------------------------------------------------------------------
INSERT INTO finance.fee_payments
    (student_id, charge_id, amount, payment_date, payment_method, reference_number)
VALUES
    -- Kwame: paid registration + lab (owes tuition 3500)
    ('22302628', 2,  500.00, '2025-09-10', 'bank_transfer', 'GHS-KWA-001'),
    ('22302628', 3,  300.00, '2025-09-10', 'mobile_money',  'GHS-KWA-002'),
    -- Ama: fully paid
    ('22302629', 4, 3500.00, '2025-09-12', 'mobile_money',  'GHS-AMA-001'),
    ('22302629', 5,  500.00, '2025-09-12', 'mobile_money',  'GHS-AMA-002'),
    -- Kofi: paid half tuition
    ('22302630', 6, 1750.00, '2025-09-15', 'cash',          'GHS-KOF-001'),
    -- Abena: registration only
    ('22302631', 10, 500.00, '2025-09-16', 'bank_transfer', 'GHS-ABE-001'),
    -- Yaw: fully paid
    ('22302632', 11, 3500.00, '2025-09-18', 'bank_transfer', 'GHS-YAW-001'),
    ('22302632', 12,  300.00, '2025-09-18', 'bank_transfer', 'GHS-YAW-002'),
    -- Akosua: paid nothing
    -- Kojo: paid tuition only (owes 800)
    ('22302634', 15, 3500.00, '2025-09-20', 'mobile_money',  'GHS-KOJ-001'),
    -- Efua: paid 1000 toward tuition
    ('22302635', 18, 1000.00, '2025-09-22', 'cash',          'GHS-EFU-001');

-- Login accounts (students self-register via the app)
-- Admin:    admin@uni.edu / admin123
-- Lecturer: kwesi.boateng@uni.edu / lect123  (LEC001)
INSERT INTO auth.users (email, password_hash, full_name, role, student_id, lecturer_id)
VALUES
    (
      'admin@uni.edu',
      '$2b$10$mt516lOA.DIBrnkW7wJhzO9anE27l0KoX6i5Dx2jZce5T4EcxFDsC',
      'System Admin',
      'admin',
      NULL,
      NULL
    ),
    (
      'kwesi.boateng@uni.edu',
      '$2b$10$hQuLUwIsUhiD3Z09VBReFu8Gasvg/O69HSxBWqEDiH9kp.ioSoMxq',
      'Kwesi Boateng',
      'lecturer',
      NULL,
      'LEC001'
    );
