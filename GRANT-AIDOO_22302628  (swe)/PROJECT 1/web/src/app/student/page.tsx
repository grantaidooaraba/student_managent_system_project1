import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER } from "@/lib/term";
import { AppNav } from "@/components/AppNav";
import { LevelForm } from "@/components/LevelForm";
import { EnrollmentTable } from "@/components/EnrollmentTable";
import { logoutAction } from "@/app/actions/auth";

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

/** Student dashboard — profile, fees, course summary (registration is a separate page). */
export default async function StudentPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "student") redirect("/");

  if (!session.studentId) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AppNav fullName={session.fullName} role="student" />
        <p className="text-slate-300">No Student ID linked to this account.</p>
      </main>
    );
  }

  const sid = session.studentId;

  const studentRes = await pool.query(
    `SELECT * FROM academic.students WHERE student_id = $1`,
    [sid]
  );
  const student = studentRes.rows[0] ?? null;

  if (!student) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AppNav fullName={session.fullName} role="student" />
        <div className="rounded-xl bg-amber-500/10 p-6 ring-1 ring-amber-500/40">
          <h1 className="text-xl font-medium text-amber-200">
            Student profile missing
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Your login still points to Student ID <strong>{sid}</strong>, but that
            record is not in the database. Log out and register again.
          </p>
          <form action={logoutAction} className="mt-4">
            <button
              type="submit"
              className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-medium text-slate-950"
            >
              Log out
            </button>
          </form>
        </div>
      </main>
    );
  }

  const level = student.level as number | null;

  const [enrollRes, paymentsRes, feesRes] = await Promise.all([
    pool.query(
      `SELECT e.enrollment_id, c.course_code, c.course_name, c.credits, c.level,
              e.academic_year, e.semester, e.status, e.grade
       FROM academic.enrollments e
       JOIN academic.courses c ON c.course_id = e.course_id
       WHERE e.student_id = $1
       ORDER BY e.academic_year DESC, e.semester, c.course_code`,
      [sid]
    ),
    pool.query(
      `SELECT payment_id, amount, payment_date, payment_method, reference_number
       FROM finance.fee_payments
       WHERE student_id = $1
       ORDER BY payment_date DESC, payment_id DESC`,
      [sid]
    ),
    pool.query<{ get_outstanding_fees: OutstandingRow[] }>(
      `SELECT finance.get_outstanding_fees() AS get_outstanding_fees`
    ),
  ]);

  const myOutstanding =
    (feesRes.rows[0]?.get_outstanding_fees ?? []).find(
      (r) => r.student_id === sid
    ) ?? null;

  const currentEnrollments = enrollRes.rows.filter(
    (e) =>
      e.academic_year === CURRENT_ACADEMIC_YEAR &&
      e.semester === CURRENT_SEMESTER
  );
  const pastEnrollments = enrollRes.rows.filter(
    (e) =>
      !(
        e.academic_year === CURRENT_ACADEMIC_YEAR &&
        e.semester === CURRENT_SEMESTER
      )
  );

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <AppNav fullName={session.fullName} role="student" />
      <h1 className="mb-2 text-3xl font-semibold text-white">Student dashboard</h1>
      <p className="mb-6 text-sm text-slate-400">
        Current term: {CURRENT_SEMESTER} semester {CURRENT_ACADEMIC_YEAR}
        {level ? ` · Level ${level}` : ""}
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <section id="profile" className="rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
          <h2 className="text-lg font-medium text-white">My profile</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Student ID</dt>
              <dd>{student.student_id}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Status</dt>
              <dd className="capitalize">{student.status}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Name</dt>
              <dd>
                {student.first_name} {student.last_name}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Level</dt>
              <dd>{level ? `Level ${level}` : "Not set"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd>{student.phone ?? "—"}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Email</dt>
              <dd>{student.email}</dd>
            </div>
          </dl>
          <div className="mt-4 border-t border-slate-700 pt-4">
            <p className="text-sm text-slate-400">
              {level
                ? "Change your level if needed."
                : "Choose your level before registering courses."}
            </p>
            <LevelForm currentLevel={level} />
          </div>
        </section>

        <section id="outstanding" className="rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
          <h2 className="text-lg font-medium text-white">Outstanding balance</h2>
          {myOutstanding ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Charged</dt>
                <dd>{cedis(myOutstanding.total_charged)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Paid</dt>
                <dd>{cedis(myOutstanding.total_paid)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-600 pt-3 text-base">
                <dt className="font-medium">Outstanding</dt>
                <dd
                  className={
                    Number(myOutstanding.outstanding) > 0
                      ? "font-semibold text-amber-300"
                      : "font-semibold text-emerald-400"
                  }
                >
                  {cedis(myOutstanding.outstanding)}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-slate-400">No fee record yet.</p>
          )}
        </section>
      </div>

      <section id="fees" className="mt-6 rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
        <h2 className="text-lg font-medium text-white">My fee payment history</h2>
        {paymentsRes.rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No payments recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-slate-600 text-slate-400">
                <tr>
                  <th className="pb-2 pr-3">Date</th>
                  <th className="pb-2 pr-3">Amount</th>
                  <th className="pb-2 pr-3">Method</th>
                  <th className="pb-2">Reference</th>
                </tr>
              </thead>
              <tbody>
                {paymentsRes.rows.map((p) => (
                  <tr key={p.payment_id} className="border-b border-slate-700/80">
                    <td className="py-2 pr-3">
                      {new Date(p.payment_date).toLocaleDateString("en-GB")}
                    </td>
                    <td className="py-2 pr-3">{cedis(p.amount)}</td>
                    <td className="py-2 pr-3 capitalize">
                      {String(p.payment_method).replace("_", " ")}
                    </td>
                    <td className="py-2">{p.reference_number ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section id="courses" className="mt-6 rounded-xl bg-slate-800/70 p-6 ring-1 ring-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium text-white">
            My courses — {CURRENT_SEMESTER} {CURRENT_ACADEMIC_YEAR}
          </h2>
          <Link
            href="/student/register-courses"
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400"
          >
            Register courses
          </Link>
        </div>
        {currentEnrollments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No enrollments for the current semester yet.{" "}
            <Link href="/student/register-courses" className="text-sky-400 hover:underline">
              Register a course
            </Link>
          </p>
        ) : (
          <EnrollmentTable rows={currentEnrollments} allowWithdraw />
        )}

        {pastEnrollments.length > 0 && (
          <>
            <h3 className="mt-8 text-base font-medium text-slate-300">
              Previous semesters (read-only)
            </h3>
            <EnrollmentTable rows={pastEnrollments} allowWithdraw={false} />
          </>
        )}
      </section>
    </main>
  );
}
