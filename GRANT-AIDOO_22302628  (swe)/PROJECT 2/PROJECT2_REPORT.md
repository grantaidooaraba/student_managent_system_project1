# CPEN 208 Project 2 - API/Web Service Report

## Existing Project 1 implementation

The repository is a Next.js 14 App Router application in `web/`. PostgreSQL is accessed through the shared `pg` pool in `web/src/lib/db.ts` using `DATABASE_URL`. Authentication is a signed, HTTP-only JWT cookie (`sms_session`) implemented with `jose`; the supported roles are `student`, `lecturer`, and `admin` (management).

Before Project 2, the app already contained login/registration, role-specific dashboards, student profile viewing and level changes, level-restricted course enrollment/withdrawal, lecturer course and TA views, and admin forms to create students, courses, lecturers, TAs, fee charges/payments, and assignments. These operations were implemented as Next.js Server Actions rather than external web-service endpoints. No Route Handlers existed.

## Project 2 changes

- `web/src/lib/api.ts` - shared API authentication, authorization, JSON validation, and safe error responses.
- `web/src/app/api/**/route.ts` - authenticated REST-style API routes for Project 1 functions.
- `web/scripts/test-api.mjs` - read-only integration test for session and role boundaries.
- `database/schema.sql` - clean schema-create script, added without modifying the user's intentionally preserved empty `sql.sql` worktree file.
- `database/backups/student_management_project2.backup` - PostgreSQL custom-format database backup created with `pg_dump`.

The existing Server Actions, UI, authentication mechanism, migrations, sample data, and outstanding-fee function were retained.

## API documentation

All endpoints require the existing `sms_session` cookie unless stated otherwise. Responses are JSON and failed authorization returns `401` (not signed in) or `403` (wrong role).

| URL | Method | Role | Purpose / request | Example success response |
|---|---|---|---|---|
| `/api/students` | GET | Admin | List student records. | `{ "students": [{ "student_id": "22302628", "level": 200 }] }` |
| `/api/students` | POST | Admin | Create student: `studentId`, `firstName`, `lastName`, `email`, `level`; optional `phone`, `address`, `status`. | `{ "student": { "student_id": "22400000" } }` |
| `/api/students/:studentId` | GET | Matching student or admin | Retrieve one student profile. | `{ "student": { "student_id": "22302628", "email": "..." } }` |
| `/api/students/:studentId` | PATCH | Matching student or admin | Student may update only `phone`/`address`; admin may update profile fields. | `{ "student": { "student_id": "22302628", "phone": "024..." } }` |
| `/api/students/:studentId` | DELETE | Admin | Delete one student. | `204 No Content` |
| `/api/courses` | GET | Any signed-in user | List course catalogue. | `{ "courses": [{ "course_id": 1, "course_code": "SWE101" }] }` |
| `/api/courses` | POST | Admin | Create course: `courseCode`, `courseName`, `credits`, `level`. | `{ "course": { "course_id": 9 } }` |
| `/api/courses/:courseId` | GET | Any signed-in user | Retrieve a course. | `{ "course": { "course_id": 1, "course_code": "SWE101" } }` |
| `/api/courses/:courseId` | PATCH / DELETE | Admin | Update supplied course fields / delete course. | `{ "course": { "course_id": 1 } }` / `204` |
| `/api/enrollments` | GET | Student, lecturer, or admin | Student sees own; lecturer sees assigned-course enrollments; admin sees all. Admin may use `?studentId=...`. | `{ "enrollments": [{ "enrollment_id": 1, "status": "enrolled" }] }` |
| `/api/enrollments` | POST | Student | Enroll logged-in student: `{ "courseId": 1 }`; course must be offered now and match level. | `{ "enrollment": { "enrollment_id": 20, "status": "enrolled" } }` |
| `/api/enrollments/:enrollmentId` | PATCH | Student, lecturer, or admin | Student sends `{ "status": "withdrawn" }` for own row; lecturer may send `{ "grade": "A" }` only in own course; admin may update `status` and/or `grade`. | `{ "enrollment": { "enrollment_id": 1, "grade": "A" } }` |
| `/api/enrollments/:enrollmentId` | DELETE | Admin | Permanently delete enrollment. | `204 No Content` |
| `/api/fees` | GET | Student or admin | Student sees own charges; admin supplies `?studentId=...`. | `{ "charges": [{ "charge_id": 1, "amount": "3500.00" }] }` |
| `/api/fees` | POST | Admin | Add fee charge: `studentId`, `feeTypeId`, `amount`, `academicYear`, `semester`; optional `dueDate`, `description`. | `{ "charge": { "charge_id": 10 } }` |
| `/api/payments` | GET | Student or admin | Student sees own payments; admin supplies `?studentId=...`. | `{ "payments": [{ "payment_id": 1, "amount": "500.00" }] }` |
| `/api/payments` | POST | Admin | Record payment: `studentId`, `amount`, `paymentMethod`; optional `chargeId`, `paymentDate`, `referenceNumber`. | `{ "payment": { "payment_id": 10 } }` |
| `/api/outstanding-fees` | Student or admin | GET | Calls `finance.get_outstanding_fees()`. Student receives only own result; admin receives all. | `{ "outstandingFees": [{ "student_id": "22302628", "outstanding": 3500 }] }` |
| `/api/lecturer-course-assignments` | GET | Lecturer or admin | Lecturer sees own assignments; admin sees all. | `{ "assignments": [{ "assignment_id": 1, "lecturer_id": "LEC001" }] }` |
| `/api/lecturer-course-assignments` | POST | Admin | Assign: `lecturerId`, `courseId`, `academicYear`, `semester`, optional `role`. | `{ "assignment": { "assignment_id": 8 } }` |
| `/api/lecturer-ta-assignments` | GET | Lecturer or admin | Lecturer sees own TA assignments; admin sees all. | `{ "assignments": [{ "assignment_id": 1, "ta_id": "TA001" }] }` |
| `/api/lecturer-ta-assignments` | POST | Admin | Assign: `lecturerId`, `taId`, `courseId`, `academicYear`, `semester`. | `{ "assignment": { "assignment_id": 8 } }` |

## Database

APIs use `academic.students`, `courses`, `enrollments`, `lecturers`, `teaching_assistants`, `lecturer_course_assignments`, `lecturer_ta_assignments`; `finance.fee_types`, `fee_charges`, `fee_payments`; and `auth.users`. `finance.get_outstanding_fees()` remains the authoritative balance calculation.

For a fresh database: run `database/schema.sql`, `inserts.sql`, `migrate_roles.sql`, `migrate_student_level.sql`, and `outstanding_fees_function.sql` (as applicable). Restore the included backup with `pg_restore --dbname="$DATABASE_URL" database/backups/student_management_project2.backup`.

## Testing

- `npm.cmd run build` passed after clearing a corrupt ignored `.next` cache. Next.js compiled all pages and 11 API routes.
- `node scripts/test-api.mjs` passed against the running application and live PostgreSQL database: anonymous API access was rejected; a student could read their own profile/payments/balance but was denied another student and assignment data; lecturer scoped enrollment data worked; admin student, fees, and assignment reads worked.
- No mutating test requests were sent, to preserve the existing sample data.

The only non-blocking build warnings are `jose` Edge Runtime compatibility warnings emitted from existing middleware imports and a OneDrive webpack cache snapshot warning.

## Requirement checklist

| Project 2 requirement | Status |
|---|---|
| API/web service source code | Satisfied - authenticated Next.js Route Handlers added. |
| PostgreSQL creation scripts | Satisfied - schema, inserts, migrations, and function scripts included. |
| Database backup | Satisfied - custom-format backup included. |
| Report | Satisfied - this report. |
| GitHub source-code push | Pending user approval; no commit or push was made. |
