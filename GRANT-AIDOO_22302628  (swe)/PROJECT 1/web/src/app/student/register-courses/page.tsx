import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER } from "@/lib/term";
import { AppNav } from "@/components/AppNav";
import { EnrollForm } from "@/components/EnrollForm";
import { EnrollmentTable } from "@/components/EnrollmentTable";
import { logoutAction } from "@/app/actions/auth";

/**
 * Dedicated page for registering courses (current term + student level only).
 */
export default async function RegisterCoursesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "student") redirect("/");
  if (!session.studentId) redirect("/student");

  const sid = session.studentId;

  const studentRes = await pool.query(
    `SELECT student_id, first_name, last_name, level
     FROM academic.students WHERE student_id = $1`,
    [sid]
  );
  const student = studentRes.rows[0];

  if (!student) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AppNav fullName={session.fullName} role="student" />
        <p className="text-slate-300">
          Student profile missing. Please log out and register again.
        </p>
        <form action={logoutAction} className="mt-4">
          <button type="submit" className="text-sky-400 underline">
            Log out
          </button>
        </form>
      </main>
    );
  }

  const level = student.level as number | null;

  const [availableRes, currentEnrollRes] = await Promise.all([
    level
      ? pool.query(
          `SELECT c.course_id, c.course_code, c.course_name, c.credits, c.level
           FROM academic.courses c
           WHERE c.level = $1
             AND EXISTS (
               SELECT 1 FROM academic.lecturer_course_assignments a
               WHERE a.course_id = c.course_id
                 AND a.academic_year = $2
                 AND a.semester = $3
             )
             AND c.course_id NOT IN (
               SELECT e.course_id FROM academic.enrollments e
               WHERE e.student_id = $4
                 AND e.academic_year = $2
                 AND e.semester = $3
                 AND e.status = 'enrolled'
             )
           ORDER BY c.course_code`,
          [level, CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER, sid]
        )
      : Promise.resolve({ rows: [] as Array<Record<string, unknown>> }),
    pool.query(
      `SELECT e.enrollment_id, c.course_code, c.course_name, c.credits, c.level,
              e.academic_year, e.semester, e.status
       FROM academic.enrollments e
       JOIN academic.courses c ON c.course_id = e.course_id
       WHERE e.student_id = $1
         AND e.academic_year = $2
         AND e.semester = $3
       ORDER BY c.course_code`,
      [sid, CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER]
    ),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <AppNav fullName={session.fullName} role="student" />

      <p className="mb-2 text-sm text-slate-400">
        <Link href="/student" className="text-sky-400 hover:underline">
          ← Back to dashboard
        </Link>
      </p>
      <h1 className="text-3xl font-semibold text-white">Register courses</h1>
      <p className="mt-2 text-slate-400">
        {student.first_name} {student.last_name} · {sid}
        {level ? ` · Level ${level}` : ""} · {CURRENT_SEMESTER} semester{" "}
        {CURRENT_ACADEMIC_YEAR}
      </p>

      {!level ? (
        <div className="mt-8 rounded-xl bg-amber-500/10 p-6 ring-1 ring-amber-500/40">
          <p className="text-amber-200">
            Set your academic level on the dashboard before registering courses.
          </p>
          <Link
            href="/student#profile"
            className="mt-3 inline-block text-sm text-sky-400 hover:underline"
          >
            Go to My profile
          </Link>
        </div>
      ) : (
        <section className="mt-8 rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
          <h2 className="text-lg font-medium text-white">Available courses</h2>
          <p className="mt-1 text-sm text-slate-400">
            Showing Level {level} courses offered this semester only.
          </p>
          <EnrollForm
            courses={
              availableRes.rows as Array<{
                course_id: number;
                course_code: string;
                course_name: string;
                credits: number;
                level: number | null;
              }>
            }
            termLabel={`${CURRENT_SEMESTER} semester ${CURRENT_ACADEMIC_YEAR}`}
          />
        </section>
      )}

      <section className="mt-6 rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
        <h2 className="text-lg font-medium text-white">
          Already registered this semester
        </h2>
        <EnrollmentTable rows={currentEnrollRes.rows} allowWithdraw />
      </section>
    </main>
  );
}
