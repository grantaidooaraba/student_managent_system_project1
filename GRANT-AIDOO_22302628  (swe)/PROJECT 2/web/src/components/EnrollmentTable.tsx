import { withdrawCourseAction } from "@/app/actions/enrollment";

type Props = {
  rows: Array<Record<string, unknown>>;
  allowWithdraw?: boolean;
};

/** Shared table for student course enrollments. */
export function EnrollmentTable({ rows, allowWithdraw = false }: Props) {
  if (rows.length === 0) {
    return (
      <p className="mt-3 text-sm text-slate-400">No courses to show.</p>
    );
  }

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-b border-slate-600 text-slate-400">
          <tr>
            <th className="pb-2 pr-3">Code</th>
            <th className="pb-2 pr-3">Course</th>
            <th className="pb-2 pr-3">Level</th>
            <th className="pb-2 pr-3">Term</th>
            <th className="pb-2 pr-3">Status</th>
            {allowWithdraw && <th className="pb-2">Action</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={String(row.enrollment_id)}
              className="border-b border-slate-700/80"
            >
              <td className="py-2 pr-3">{String(row.course_code)}</td>
              <td className="py-2 pr-3">{String(row.course_name)}</td>
              <td className="py-2 pr-3">{String(row.level ?? "—")}</td>
              <td className="py-2 pr-3">
                {String(row.semester)} {String(row.academic_year)}
              </td>
              <td className="py-2 pr-3 capitalize">{String(row.status)}</td>
              {allowWithdraw && (
                <td className="py-2">
                  {row.status === "enrolled" && (
                    <form action={withdrawCourseAction}>
                      <input
                        type="hidden"
                        name="enrollmentId"
                        value={String(row.enrollment_id)}
                      />
                      <button
                        type="submit"
                        className="text-xs text-amber-300 hover:underline"
                      >
                        Withdraw
                      </button>
                    </form>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
