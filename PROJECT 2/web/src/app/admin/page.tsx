import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { AppNav } from "@/components/AppNav";
import { AdminForm, adminFieldClass as f } from "@/components/AdminForm";
import {
  adminAddStudent,
  adminAddCourse,
  adminAddLecturer,
  adminAddTa,
  adminRecordPayment,
  adminAssignLecturerCourse,
  adminAssignLecturerTa,
  adminAddFeeCharge,
} from "@/app/actions/admin";

type OutstandingRow = {
  student_id: string;
  full_name: string;
  total_charged: number;
  total_paid: number;
  outstanding: number;
};

function cedis(amount: number) {
  return `GH₵ ${Number(amount).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Administrator / management dashboard — full department control.
 */
export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");

  const [
    students,
    courses,
    lecturers,
    tas,
    feeTypes,
    enrollments,
    outstanding,
    lecCourses,
    lecTas,
  ] = await Promise.all([
    pool.query(
      `SELECT student_id, first_name, last_name, email, phone, status
       FROM academic.students ORDER BY student_id`
    ),
    pool.query(
      `SELECT course_id, course_code, course_name, credits, level
       FROM academic.courses ORDER BY course_code`
    ),
    pool.query(
      `SELECT lecturer_id, first_name, last_name, email, title
       FROM academic.lecturers ORDER BY lecturer_id`
    ),
    pool.query(
      `SELECT ta_id, first_name, last_name, email
       FROM academic.teaching_assistants ORDER BY ta_id`
    ),
    pool.query(`SELECT fee_type_id, name, default_amount FROM finance.fee_types ORDER BY fee_type_id`),
    pool.query(
      `SELECT e.enrollment_id, e.student_id, c.course_code, e.semester, e.academic_year, e.status
       FROM academic.enrollments e
       JOIN academic.courses c ON c.course_id = e.course_id
       ORDER BY e.student_id LIMIT 50`
    ),
    pool.query<{ get_outstanding_fees: OutstandingRow[] }>(
      `SELECT finance.get_outstanding_fees() AS get_outstanding_fees`
    ),
    pool.query(
      `SELECT l.lecturer_id, l.first_name, l.last_name, c.course_code, a.role, a.semester
       FROM academic.lecturer_course_assignments a
       JOIN academic.lecturers l ON l.lecturer_id = a.lecturer_id
       JOIN academic.courses c ON c.course_id = a.course_id
       ORDER BY l.lecturer_id`
    ),
    pool.query(
      `SELECT l.lecturer_id, t.ta_id, t.first_name, t.last_name, c.course_code
       FROM academic.lecturer_ta_assignments a
       JOIN academic.lecturers l ON l.lecturer_id = a.lecturer_id
       JOIN academic.teaching_assistants t ON t.ta_id = a.ta_id
       JOIN academic.courses c ON c.course_id = a.course_id
       ORDER BY l.lecturer_id`
    ),
  ]);

  const feesJson = outstanding.rows[0]?.get_outstanding_fees ?? [];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <AppNav fullName={session.fullName} role="admin" />
      <h1 className="mb-2 text-3xl font-semibold text-white">Admin dashboard</h1>
      <p className="mb-8 text-slate-400">
        Department office — manage students, courses, lecturers, TAs, payments, and assignments.
      </p>

      {/* Quick nav */}
      <nav className="mb-8 flex flex-wrap gap-2 text-xs">
        {[
          ["students", "Students"],
          ["courses", "Courses"],
          ["lecturers", "Lecturers"],
          ["tas", "TAs"],
          ["payments", "Payments"],
          ["assignments", "Assignments"],
          ["reports", "Reports"],
        ].map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="rounded-full border border-slate-600 px-3 py-1 text-slate-300 hover:border-sky-400 hover:text-sky-300"
          >
            {label}
          </a>
        ))}
      </nav>

      {/* Students */}
      <section id="students" className="mb-10">
        <h2 className="mb-4 text-xl font-medium text-white">Students</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-xl bg-slate-800/70 p-4 ring-1 ring-slate-700">
            <table className="w-full min-w-[400px] text-left text-sm">
              <thead className="text-slate-400">
                <tr>
                  <th className="pb-2">ID</th>
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Email</th>
                </tr>
              </thead>
              <tbody>
                {students.rows.map((s) => (
                  <tr key={s.student_id} className="border-t border-slate-700">
                    <td className="py-2">{s.student_id}</td>
                    <td className="py-2">
                      {s.first_name} {s.last_name}
                    </td>
                    <td className="py-2">{s.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <AdminForm title="Add student" action={adminAddStudent} submitLabel="Add student">
            <input className={f} name="studentId" placeholder="Student ID e.g. 22302628" required />
            <input className={f} name="firstName" placeholder="First name" required />
            <input className={f} name="lastName" placeholder="Last name" required />
            <input className={f} name="email" type="email" placeholder="Email" required />
            <select className={f} name="level" required defaultValue="">
              <option value="" disabled>
                Academic level…
              </option>
              <option value="100">Level 100</option>
              <option value="200">Level 200</option>
              <option value="300">Level 300</option>
              <option value="400">Level 400</option>
            </select>
            <input className={f} name="phone" placeholder="Phone" />
            <input className={f} name="address" placeholder="Address (city)" />
          </AdminForm>
        </div>
      </section>

      {/* Courses */}
      <section id="courses" className="mb-10">
        <h2 className="mb-4 text-xl font-medium text-white">Courses</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <ul className="space-y-2 rounded-xl bg-slate-800/70 p-4 text-sm ring-1 ring-slate-700">
            {courses.rows.map((c) => (
              <li key={c.course_id} className="border-b border-slate-700 pb-2">
                <span className="text-sky-300">{c.course_code}</span> — {c.course_name} (
                {c.credits} cr)
              </li>
            ))}
          </ul>
          <AdminForm title="Create course" action={adminAddCourse} submitLabel="Create course">
            <input className={f} name="courseCode" placeholder="Code e.g. SWE305" required />
            <input className={f} name="courseName" placeholder="Course name" required />
            <input className={f} name="credits" type="number" min={1} placeholder="Credits" required />
            <select className={f} name="level" defaultValue="300">
              <option value="100">Level 100</option>
              <option value="200">Level 200</option>
              <option value="300">Level 300</option>
              <option value="400">Level 400</option>
            </select>
          </AdminForm>
        </div>
      </section>

      {/* Lecturers */}
      <section id="lecturers" className="mb-10">
        <h2 className="mb-4 text-xl font-medium text-white">Lecturers</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <ul className="space-y-2 rounded-xl bg-slate-800/70 p-4 text-sm ring-1 ring-slate-700">
            {lecturers.rows.map((l) => (
              <li key={l.lecturer_id} className="border-b border-slate-700 pb-2">
                {l.lecturer_id} — {l.title} {l.first_name} {l.last_name} ({l.email})
              </li>
            ))}
          </ul>
          <AdminForm
            title="Add lecturer (+ optional login)"
            action={adminAddLecturer}
            submitLabel="Add lecturer"
          >
            <input className={f} name="lecturerId" placeholder="ID e.g. LEC004" required />
            <input className={f} name="title" placeholder="Title e.g. Dr" defaultValue="Dr" />
            <input className={f} name="firstName" placeholder="First name" required />
            <input className={f} name="lastName" placeholder="Last name" required />
            <input className={f} name="email" type="email" placeholder="Email (login)" required />
            <input className={f} name="phone" placeholder="Phone" />
            <input
              className={f}
              name="password"
              type="password"
              placeholder="Login password (optional, min 6)"
            />
          </AdminForm>
        </div>
      </section>

      {/* TAs */}
      <section id="tas" className="mb-10">
        <h2 className="mb-4 text-xl font-medium text-white">Teaching assistants</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <ul className="space-y-2 rounded-xl bg-slate-800/70 p-4 text-sm ring-1 ring-slate-700">
            {tas.rows.map((t) => (
              <li key={t.ta_id} className="border-b border-slate-700 pb-2">
                {t.ta_id} — {t.first_name} {t.last_name}
              </li>
            ))}
          </ul>
          <AdminForm title="Add TA" action={adminAddTa} submitLabel="Add TA">
            <input className={f} name="taId" placeholder="ID e.g. TA004" required />
            <input className={f} name="firstName" placeholder="First name" required />
            <input className={f} name="lastName" placeholder="Last name" required />
            <input className={f} name="email" type="email" placeholder="Email" required />
            <input className={f} name="phone" placeholder="Phone" />
          </AdminForm>
        </div>
      </section>

      {/* Payments */}
      <section id="payments" className="mb-10">
        <h2 className="mb-4 text-xl font-medium text-white">Payments & charges</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <AdminForm title="Record fee payment" action={adminRecordPayment} submitLabel="Record payment">
            <select className={f} name="studentId" required defaultValue="">
              <option value="" disabled>
                Select student…
              </option>
              {students.rows.map((s) => (
                <option key={s.student_id} value={s.student_id}>
                  {s.student_id} — {s.first_name} {s.last_name}
                </option>
              ))}
            </select>
            <input className={f} name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (GHS)" required />
            <select className={f} name="paymentMethod" defaultValue="mobile_money">
              <option value="mobile_money">Mobile money</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="cash">Cash</option>
            </select>
            <input className={f} name="reference" placeholder="Reference (optional)" />
          </AdminForm>

          <AdminForm title="Add fee charge" action={adminAddFeeCharge} submitLabel="Add charge">
            <select className={f} name="studentId" required defaultValue="">
              <option value="" disabled>
                Select student…
              </option>
              {students.rows.map((s) => (
                <option key={s.student_id} value={s.student_id}>
                  {s.student_id} — {s.first_name} {s.last_name}
                </option>
              ))}
            </select>
            <select className={f} name="feeTypeId" required defaultValue="">
              <option value="" disabled>
                Fee type…
              </option>
              {feeTypes.rows.map((ft) => (
                <option key={ft.fee_type_id} value={ft.fee_type_id}>
                  {ft.name} (default GH₵ {ft.default_amount})
                </option>
              ))}
            </select>
            <input className={f} name="amount" type="number" step="0.01" min="0" placeholder="Amount (GHS)" required />
          </AdminForm>
        </div>
      </section>

      {/* Assignments */}
      <section id="assignments" className="mb-10">
        <h2 className="mb-4 text-xl font-medium text-white">Course assignments</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <AdminForm
            title="Assign lecturer → course"
            action={adminAssignLecturerCourse}
            submitLabel="Assign lecturer"
          >
            <select className={f} name="lecturerId" required defaultValue="">
              <option value="" disabled>
                Lecturer…
              </option>
              {lecturers.rows.map((l) => (
                <option key={l.lecturer_id} value={l.lecturer_id}>
                  {l.lecturer_id} — {l.first_name} {l.last_name}
                </option>
              ))}
            </select>
            <select className={f} name="courseId" required defaultValue="">
              <option value="" disabled>
                Course…
              </option>
              {courses.rows.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_code} — {c.course_name}
                </option>
              ))}
            </select>
            <select className={f} name="role" defaultValue="primary">
              <option value="primary">Primary</option>
              <option value="co-lecturer">Co-lecturer</option>
            </select>
            <input className={f} name="academicYear" defaultValue="2025/2026" />
            <select className={f} name="semester" defaultValue="First">
              <option>First</option>
              <option>Second</option>
              <option>Summer</option>
            </select>
          </AdminForm>

          <AdminForm
            title="Assign TA → lecturer / course"
            action={adminAssignLecturerTa}
            submitLabel="Assign TA"
          >
            <select className={f} name="lecturerId" required defaultValue="">
              <option value="" disabled>
                Lecturer…
              </option>
              {lecturers.rows.map((l) => (
                <option key={l.lecturer_id} value={l.lecturer_id}>
                  {l.lecturer_id} — {l.first_name} {l.last_name}
                </option>
              ))}
            </select>
            <select className={f} name="taId" required defaultValue="">
              <option value="" disabled>
                TA…
              </option>
              {tas.rows.map((t) => (
                <option key={t.ta_id} value={t.ta_id}>
                  {t.ta_id} — {t.first_name} {t.last_name}
                </option>
              ))}
            </select>
            <select className={f} name="courseId" required defaultValue="">
              <option value="" disabled>
                Course…
              </option>
              {courses.rows.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_code}
                </option>
              ))}
            </select>
            <input className={f} name="academicYear" defaultValue="2025/2026" />
            <select className={f} name="semester" defaultValue="First">
              <option>First</option>
              <option>Second</option>
              <option>Summer</option>
            </select>
          </AdminForm>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2 text-sm">
          <div className="rounded-xl bg-slate-800/70 p-4 ring-1 ring-slate-700">
            <h3 className="mb-2 font-medium text-white">Current lecturer → course</h3>
            <ul className="space-y-1 text-slate-300">
              {lecCourses.rows.map((r, i) => (
                <li key={i}>
                  {r.lecturer_id} → {r.course_code} ({r.role})
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-slate-800/70 p-4 ring-1 ring-slate-700">
            <h3 className="mb-2 font-medium text-white">Current lecturer → TA</h3>
            <ul className="space-y-1 text-slate-300">
              {lecTas.rows.map((r, i) => (
                <li key={i}>
                  {r.lecturer_id} ← {r.ta_id} on {r.course_code}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Reports */}
      <section id="reports" className="mb-10">
        <h2 className="mb-4 text-xl font-medium text-white">Reports</h2>
        <div className="rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
          <h3 className="font-medium text-white">Outstanding fees (all students)</h3>
          <p className="text-xs text-slate-500">finance.get_outstanding_fees()</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="text-slate-400">
                <tr>
                  <th className="pb-2">ID</th>
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Charged</th>
                  <th className="pb-2">Paid</th>
                  <th className="pb-2">Outstanding</th>
                </tr>
              </thead>
              <tbody>
                {feesJson.map((r) => (
                  <tr key={r.student_id} className="border-t border-slate-700">
                    <td className="py-2">{r.student_id}</td>
                    <td className="py-2">{r.full_name}</td>
                    <td className="py-2">{cedis(r.total_charged)}</td>
                    <td className="py-2">{cedis(r.total_paid)}</td>
                    <td className="py-2 text-amber-300">{cedis(r.outstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
          <h3 className="font-medium text-white">Recent enrollments</h3>
          <ul className="mt-3 space-y-1 text-sm text-slate-300">
            {enrollments.rows.map((e) => (
              <li key={e.enrollment_id}>
                {e.student_id} → {e.course_code} ({e.status}) · {e.semester} {e.academic_year}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
