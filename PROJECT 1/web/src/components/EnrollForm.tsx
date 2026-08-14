"use client";

import { useFormState, useFormStatus } from "react-dom";
import {
  enrollCourseAction,
  type EnrollState,
} from "@/app/actions/enrollment";

type Course = {
  course_id: number;
  course_code: string;
  course_name: string;
  credits: number;
  level: number | null;
};

const initial: EnrollState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-emerald-500 px-4 py-2 font-medium text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
    >
      {pending ? "Registering…" : "Register course"}
    </button>
  );
}

/** Form for a student to enroll in an available course. */
export function EnrollForm({
  courses,
  termLabel,
}: {
  courses: Course[];
  termLabel?: string;
}) {
  const [state, formAction] = useFormState(enrollCourseAction, initial);

  if (courses.length === 0) {
    return (
      <p className="mt-3 text-sm text-slate-400">
        No courses available for your level in the current semester (or you are
        already enrolled in all of them).
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-4 space-y-3">
      {state.error && (
        <p className="rounded-md bg-red-500/15 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-md bg-emerald-500/15 px-3 py-2 text-sm text-emerald-300">
          {state.success}
        </p>
      )}
      <label className="block text-sm text-slate-300">
        Select course
        <select
          name="courseId"
          required
          className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-400"
          defaultValue=""
        >
          <option value="" disabled>
            Choose a course…
          </option>
          {courses.map((c) => (
            <option key={c.course_id} value={c.course_id}>
              {c.course_code} — {c.course_name} (L{c.level}, {c.credits} credits)
            </option>
          ))}
        </select>
      </label>
      <p className="text-xs text-slate-500">
        Term: {termLabel ?? "Current semester only"}
      </p>
      <SubmitButton />
    </form>
  );
}
