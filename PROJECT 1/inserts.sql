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
--dummy data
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

--actual data
INSERT INTO academic.students
(student_id, first_name, last_name, email, phone, date_of_birth, gender, address, enrollment_year, level, status)
VALUES
('22384451', 'Neaquittae Golda', 'Abu', 'neauquittae.abu@ug.edu.gh', '0244111001', '2005-03-14', 'Female', 'Accra', 2024, 200, 'active'),
('22357814', 'Stephen Yaw', 'Adzasa', 'stephen.adzasa@ug.edu.gh', '0554111002', '2004-07-22', 'Male', 'Tema', 2024, 200, 'active'),
('22375367', 'Beaa Osei-Safo', 'Afia', 'beaa.afia@ug.edu.gh', '0204111003', '2005-01-19', 'Female', 'Kumasi', 2024, 200, 'active'),
('22397756', 'Ryan', 'Agbemavi', 'ryan.agbemavi@ug.edu.gh', '0274111004', '2004-11-08', 'Male', 'Ho', 2024, 200, 'active'),
('22369321', 'Nathaniel Tetteh', 'Agormeda', 'nathaniel.agormeda@ug.edu.gh', '0244111005', '2005-06-12', 'Male', 'Accra', 2024, 200, 'active'),
('22301848', 'Mohammed Sahih Kayelgu', 'Ahmad', 'mohammed.ahmad@ug.edu.gh', '0554111006', '2004-09-25', 'Male', 'Tamale', 2024, 200, 'active'),
('22339520', 'Yaa Obeng', 'Amprofi', 'yaa.amprofi@ug.edu.gh', '0204111007', '2005-02-03', 'Female', 'Cape Coast', 2024, 200, 'active'),
('22333597', 'Esme Lilian', 'Asante', 'esme.asante@ug.edu.gh', '0274111008', '2004-12-17', 'Female', 'Accra', 2024, 200, 'active'),
('22268986', 'Gabriel Kwaku', 'Asante', 'gabriel.asante@ug.edu.gh', '0244111009', '2004-05-29', 'Male', 'Koforidua', 2024, 200, 'active'),
('22381577', 'Daniel', 'Botchway', 'daniel.botchway@ug.edu.gh', '0554111010', '2005-08-11', 'Male', 'Accra', 2024, 200, 'active'),
('22315830', 'Assibey-Yeboah', 'Brian', 'brian.assibey@ug.edu.gh', '0204111011', '2004-04-06', 'Male', 'Tema', 2024, 200, 'active'),
('22388189', 'Mensah', 'Caleb', 'caleb.mensah@ug.edu.gh', '0274111012', '2005-10-21', 'Male', 'Accra', 2024, 200, 'active'),
('22393520', 'Desmond Ofori', 'Cyril', 'desmond.cyril@ug.edu.gh', '0244111013', '2004-03-15', 'Male', 'Kumasi', 2024, 200, 'active'),
('22312110', 'Kwame Odoi-Anim', 'David', 'kwame.david@ug.edu.gh', '0554111014', '2005-07-09', 'Male', 'Accra', 2024, 200, 'active'),
('22300896', 'Collins Kweku', 'Doe', 'collins.doe@ug.edu.gh', '0204111015', '2004-01-27', 'Male', 'Cape Coast', 2024, 200, 'active'),
('22397491', 'Kwaw Adjei', 'Douglas', 'kwaw.douglas@ug.edu.gh', '0274111016', '2005-09-18', 'Male', 'Tema', 2024, 200, 'active'),
('22387715', 'Apu Apawudza', 'Dzidzor', 'apu.dzidzor@ug.edu.gh', '0244111017', '2004-06-23', 'Female', 'Ho', 2024, 200, 'active'),
('22382302', 'Kakra Ankrah', 'Edward', 'kakra.edward@ug.edu.gh', '0554111018', '2005-02-14', 'Male', 'Accra', 2024, 200, 'active'),
('22379061', 'Akotuah Osae', 'Emmanuel', 'akotuah.emmanuel@ug.edu.gh', '0204111019', '2004-08-30', 'Male', 'Kumasi', 2024, 200, 'active'),
('22368809', 'Dery', 'Emmanuel', 'dery.emmanuel@ug.edu.gh', '0274111020', '2005-11-05', 'Male', 'Tamale', 2024, 200, 'active'),
('22370498', 'Edric Kweku Nartey', 'Ethan', 'edric.ethan@ug.edu.gh', '0244111021', '2004-10-13', 'Male', 'Accra', 2024, 200, 'active'),
('22382425', 'Akwasi Sarkodie Yeboah', 'Gilbert', 'akwasi.gilbert@ug.edu.gh', '0554111022', '2005-03-28', 'Male', 'Koforidua', 2024, 200, 'active'),
('22396551', 'Xornam Kyekye', 'Jerrold', 'xornam.jerrold@ug.edu.gh', '0204111023', '2004-12-02', 'Male', 'Ho', 2024, 200, 'active'),
('22398562', 'Amankwah', 'Joseph', 'joseph.amankwah@ug.edu.gh', '0274111024', '2005-05-16', 'Male', 'Accra', 2024, 200, 'active'),
('22398596', 'Appiah', 'Joshua', 'joshua.appiah@ug.edu.gh', '0244111025', '2004-09-07', 'Male', 'Kumasi', 2024, 200, 'active'),
('22385323', 'Gyampoh Addo', 'Jude', 'jude.gyampoh@ug.edu.gh', '0554111026', '2005-01-31', 'Male', 'Tema', 2024, 200, 'active'),
('22303421', 'Winambe Tetteh-Kumah', 'Kemausuor', 'winambe.kemausuor@ug.edu.gh', '0204111027', '2004-07-14', 'Female', 'Accra', 2024, 200, 'active'),
('22407033', 'Segbefia', 'Kenzi', 'kenzi.segbefia@ug.edu.gh', '0274111028', '2005-04-19', 'Female', 'Ho', 2024, 200, 'active'),
('22299189', 'Ntiako David', 'Kessey', 'ntiako.kessey@ug.edu.gh', '0244111029', '2004-02-08', 'Male', 'Cape Coast', 2024, 200, 'active'),
('22407837', 'Caldicock Quartey', 'Kingsley', 'caldicock.kingsley@ug.edu.gh', '0554111030', '2005-08-26', 'Male', 'Accra', 2024, 200, 'active'),
('22412615', 'Boateng Oware-Tano', 'Kofi', 'kofi.boateng@ug.edu.gh', '0204111031', '2004-06-11', 'Male', 'Kumasi', 2024, 200, 'active'),
('22411009', 'Aninkorah Barimah', 'Kwaku', 'kwaku.aninkorah@ug.edu.gh', '0274111032', '2005-10-04', 'Male', 'Tema', 2024, 200, 'active'),
('22382547', 'Ayeh Obeng', 'Kwame', 'kwame.ayeh@ug.edu.gh', '0244111033', '2004-03-22', 'Male', 'Accra', 2024, 200, 'active'),
('22373317', 'Kesse Quaicoe', 'Kwamena', 'kwamena.kessey@ug.edu.gh', '0554111034', '2005-07-18', 'Male', 'Cape Coast', 2024, 200, 'active'),
('22339058', 'Abena Amihere Ahu', 'Maame', 'maame.abena@ug.edu.gh', '0204111035', '2004-11-29', 'Female', 'Accra', 2024, 200, 'active'),
('22302628', 'Araba Grant-Aidoo', 'Maame', 'maame.araba@ug.edu.gh', '0274111036', '2004-03-12', 'Female', 'Accra', 2024, 200, 'active'),
('22396566', 'Kelvin Oppong', 'Manford', 'kelvin.manford@ug.edu.gh', '0244111037', '2005-05-08', 'Male', 'Kumasi', 2024, 200, 'active'),
('22325819', 'Adwoa Dansowaah Odoom', 'Nana', 'nana.adwoa@ug.edu.gh', '0554111038', '2004-08-17', 'Female', 'Tema', 2024, 200, 'active'),
('22344703', 'Anokye', 'Nana', 'nana.anokye@ug.edu.gh', '0204111039', '2005-02-25', 'Male', 'Accra', 2024, 200, 'active'),
('22306910', 'Yeboaah Kwarfo', 'Newlove', 'newlove.kwarfo@ug.edu.gh', '0274111040', '2004-09-13', 'Male', 'Koforidua', 2024, 200, 'active'),
('22385472', 'Ernest Antwi', 'Obeng', 'ernest.obeng@ug.edu.gh', '0244111041', '2005-06-27', 'Male', 'Accra', 2024, 200, 'active'),
('22399214', 'Ruth', 'Obeng', 'ruth.obeng@ug.edu.gh', '0554111042', '2004-01-15', 'Female', 'Tema', 2024, 200, 'active'),
('22263126', 'Koranteng Yaw Poku', 'Owusu', 'koranteng.owusu@ug.edu.gh', '0204111043', '2005-03-09', 'Male', 'Kumasi', 2024, 200, 'active'),
('22373463', 'Nana Boadiwaa', 'Owusu', 'nana.boadiwaa@ug.edu.gh', '0274111044', '2004-12-21', 'Female', 'Accra', 2024, 200, 'active'),
('22381702', 'Akosua Asiedua Frimpong', 'Paula', 'akosua.paula@ug.edu.gh', '0244111045', '2005-07-03', 'Female', 'Cape Coast', 2024, 200, 'active'),
('22387846', 'Emile', 'Quaicoo', 'emile.quaicoo@ug.edu.gh', '0554111046', '2004-04-18', 'Male', 'Accra', 2024, 200, 'active'),
('22263922', 'Alvin Nii Lartey Lartey', 'Romel', 'alvin.romel@ug.edu.gh', '0204111047', '2005-10-12', 'Male', 'Tema', 2024, 200, 'active'),
('22401641', 'Naa Adaku Mettle', 'Sandra', 'naa.sandra@ug.edu.gh', '0274111048', '2004-06-05', 'Female', 'Accra', 2024, 200, 'active'),
('22403781', 'Kofi Bempong', 'Sekyere', 'kofi.sekyere@ug.edu.gh', '0244111049', '2005-01-24', 'Male', 'Kumasi', 2024, 200, 'active'),
('22304260', 'Christian Edward Nii Mantey', 'Tetteh', 'christian.tetteh@ug.edu.gh', '0554111050', '2004-08-09', 'Male', 'Accra', 2024, 200, 'active'),
('22304013', 'Sonnu', 'Tietaah', 'sonnu.tietaah@ug.edu.gh', '0204111051', '2005-05-21', 'Male', 'Tamale', 2024, 200, 'active'),
('22302188', 'Jerry Quansah', 'Van', 'jerry.van@ug.edu.gh', '0274111052', '2004-11-16', 'Male', 'Accra', 2024, 200, 'active'),
('22299949', 'Enchill', 'William', 'william.enchill@ug.edu.gh', '0244111053', '2005-02-07', 'Male', 'Tema', 2024, 200, 'active'),
('22415339', 'Kwesi Saah', 'Kelvin', 'kwesi.kelvin@ug.edu.gh', '0554111054', '2004-07-29', 'Male', 'Cape Coast', 2024, 200, 'active'),
('22328334', 'Hannah Seyram', 'Etsey', 'hannah.etsey@ug.edu.gh', '0204111055', '2005-09-02', 'Female', 'Ho', 2024, 200, 'active'),
('22412982', 'Mini', 'Adu', 'mini.adu@ug.edu.gh', '0274111056', '2004-03-17', 'Female', 'Accra', 2024, 200, 'active'),
('22321110', 'Nana Osei Amofa', 'Gideon', 'nana.gideon@ug.edu.gh', '0244111057', '2005-06-14', 'Male', 'Kumasi', 2024, 200, 'active'),
('22306021', 'Badu Amponsah', 'Paul', 'paul.badu@ug.edu.gh', '0554111058', '2004-10-28', 'Male', 'Accra', 2024, 200, 'active'),
('22385391', 'Abdul-Majeed Stephen', 'Najiib', 'abdul.najiib@ug.edu.gh', '0204111059', '2005-04-06', 'Male', 'Tamale', 2024, 200, 'active'),
('22394866', 'Kwame Asirifi', 'Joshua', 'kwame.joshua@ug.edu.gh', '0274111060', '2004-12-11', 'Male', 'Accra', 2024, 200, 'active'),
('22382601', 'Juliet', 'Eklou', 'juliet.eklou@ug.edu.gh', '0244111061', '2005-08-23', 'Female', 'Ho', 2024, 200, 'active'),
('22271867', 'Rebecca Ayebo', 'De-Andra', 'rebecca.deandra@ug.edu.gh', '0554111062', '2004-05-19', 'Female', 'Accra', 2024, 200, 'active'),
('224018189', 'Nasir', 'Mas''ud', 'nasir.masud@ug.edu.gh', '0204111063', '2005-01-11', 'Male', 'Accra', 2024, 200, 'active'),
('22407018', 'Dwomoh Frimpong', 'Daniel', 'dwomoh.daniel@ug.edu.gh', '0274111064', '2004-09-24', 'Male', 'Kumasi', 2024, 200, 'active'),
('22376708', 'Priscilla', 'Adjei', 'priscilla.adjei@ug.edu.gh', '0244111065', '2005-03-05', 'Female', 'Tema', 2024, 200, 'active'),
('22377537', 'Adomako', 'Reuben', 'reuben.adomako@ug.edu.gh', '0554111066', '2004-06-18', 'Male', 'Accra', 2024, 200, 'active'),
('22400543', 'Frederick', 'Ocansey', 'frederick.ocansey@ug.edu.gh', '0204111067', '2005-11-09', 'Male', 'Cape Coast', 2024, 200, 'active'),
('22402666', 'Darlington', 'Dogbatse', 'darlington.dogbatse@ug.edu.gh', '0274111068', '2004-02-22', 'Male', 'Ho', 2024, 200, 'active'),
('22416112', 'Thomas', 'Troy', 'thomas.troy@ug.edu.gh', '0244111069', '2005-07-31', 'Male', 'Accra', 2024, 200, 'active'),
('22395074', 'Tiwaah', 'Lydia', 'tiwaah.lydia@ug.edu.gh', '0554111070', '2004-10-06', 'Female', 'Kumasi', 2024, 200, 'active');

-- ---------------------------------------------------------------------------
-- Courses
-- ---------------------------------------------------------------------------
--dummy data
INSERT INTO academic.courses (course_code, course_name, credits, level)
VALUES
    ('SWE101', 'Introduction to Software Engineering', 3, 100),
    ('CSC201', 'Data Structures',                      3, 200),
    ('SWE301', 'Database Systems',                     3, 300),
    ('CPE302', 'Computer Networks',                    3, 300),
    ('SWE401', 'Software Project Management',          3, 400);
--actual data
INSERT INTO academic.courses (course_code, course_name, credits, level)
VALUES
    ('SENG202', 'Differential Equations',              4, 200),
    ('CPEN202', 'Computer Systems Design',             3, 200),
    ('CPEN204', 'Data Structures and Algorithms',      3, 200),
    ('CPEN206', 'Linear Circuits',                     3, 200),
    ('CPEN208', 'Software Engineering',               3, 200),
    ('CPEN212', 'Data Communications',                2, 200),
    ('CBAS210', 'Academic Writing II',                 3, 200);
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
