import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { AppNav } from "@/components/AppNav";

/**
 * Lecturer dashboard — only their courses, TAs, and students in those courses.
 * Cannot see all students, fees, or assign themselves.
 */
export default async function LecturerPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "lecturer") redirect("/");

  const lid = session.lecturerId;
  if (!lid) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AppNav fullName={session.fullName} role="lecturer" />
        <p className="text-slate-300">
          No lecturer ID linked to this account. Ask the administrator to link
          your staff ID.
        </p>
      </main>
    );
  }

  const [coursesRes, studentsRes, tasRes, profileRes] = await Promise.all([
    pool.query(
      `SELECT a.assignment_id, c.course_id, c.course_code, c.course_name, c.credits,
              a.academic_year, a.semester, a.role
       FROM academic.lecturer_course_assignments a
       JOIN academic.courses c ON c.course_id = a.course_id
       WHERE a.lecturer_id = $1
       ORDER BY c.course_code`,
      [lid]
    ),
    pool.query(
      `SELECT DISTINCT s.student_id, s.first_name, s.last_name, s.email,
              c.course_code, c.course_name, e.status AS enroll_status
       FROM academic.lecturer_course_assignments a
       JOIN academic.enrollments e
         ON e.course_id = a.course_id
        AND e.academic_year = a.academic_year
        AND e.semester = a.semester
       JOIN academic.students s ON s.student_id = e.student_id
       JOIN academic.courses c ON c.course_id = a.course_id
       WHERE a.lecturer_id = $1
         AND e.status = 'enrolled'
       ORDER BY c.course_code, s.student_id`,
      [lid]
    ),
    pool.query(
      `SELECT t.ta_id, t.first_name, t.last_name, t.email, c.course_code,
              a.academic_year, a.semester
       FROM academic.lecturer_ta_assignments a
       JOIN academic.teaching_assistants t ON t.ta_id = a.ta_id
       JOIN academic.courses c ON c.course_id = a.course_id
       WHERE a.lecturer_id = $1
       ORDER BY t.ta_id`,
      [lid]
    ),
    pool.query(
      `SELECT lecturer_id, first_name, last_name, email, phone, title, department
       FROM academic.lecturers WHERE lecturer_id = $1`,
      [lid]
    ),
  ]);

  const profile = profileRes.rows[0];

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <AppNav fullName={session.fullName} role="lecturer" />
      <h1 className="mb-2 text-3xl font-semibold text-white">Lecturer dashboard</h1>
      {profile && (
        <p className="mb-8 text-slate-400">
          {profile.title} {profile.first_name} {profile.last_name} · {profile.lecturer_id} ·{" "}
          {profile.department}
        </p>
      )}

      {/* My courses */}
      <section className="rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
        <h2 className="text-lg font-medium text-white">My courses</h2>
        {coursesRes.rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No courses assigned yet. The administrator assigns courses.
          </p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm">
            {coursesRes.rows.map((c) => (
              <li
                key={c.assignment_id}
                className="flex flex-wrap justify-between gap-2 border-b border-slate-700/70 pb-2"
              >
                <span>
                  <span className="text-sky-300">{c.course_code}</span> — {c.course_name}
                </span>
                <span className="text-slate-400">
                  {c.role} · {c.semester} {c.academic_year}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Students in my courses */}
      <section className="mt-6 rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
        <h2 className="text-lg font-medium text-white">Students in my courses</h2>
        <p className="mt-1 text-xs text-slate-500">
          Only students enrolled in courses assigned to you (not the full student list).
        </p>
        {studentsRes.rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No enrolled students found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-slate-600 text-slate-400">
                <tr>
                  <th className="pb-2 pr-3">Course</th>
                  <th className="pb-2 pr-3">Student ID</th>
                  <th className="pb-2 pr-3">Name</th>
                  <th className="pb-2">Email</th>
                </tr>
              </thead>
              <tbody>
                {studentsRes.rows.map((s, i) => (
                  <tr key={`${s.student_id}-${s.course_code}-${i}`} className="border-b border-slate-700/80">
                    <td className="py-2 pr-3">{s.course_code}</td>
                    <td className="py-2 pr-3">{s.student_id}</td>
                    <td className="py-2 pr-3">
                      {s.first_name} {s.last_name}
                    </td>
                    <td className="py-2">{s.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* My TAs */}
      <section className="mt-6 rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
        <h2 className="text-lg font-medium text-white">My TAs</h2>
        {tasRes.rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No teaching assistants assigned to you yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm">
            {tasRes.rows.map((t, i) => (
              <li key={`${t.ta_id}-${i}`} className="border-b border-slate-700/70 pb-2">
                <span className="text-sky-300">{t.ta_id}</span> — {t.first_name}{" "}
                {t.last_name} ({t.email}) on {t.course_code}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
