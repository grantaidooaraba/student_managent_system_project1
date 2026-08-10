"use client";

import { useFormState, useFormStatus } from "react-dom";
import {
  updateStudentLevelAction,
  type EnrollState,
} from "@/app/actions/enrollment";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-60"
    >
      {pending ? "Saving…" : "Save level"}
    </button>
  );
}

export function LevelForm({ currentLevel }: { currentLevel: number | null }) {
  const [state, formAction] = useFormState(updateStudentLevelAction, {} as EnrollState);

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
        Academic level
        <select
          name="level"
          required
          defaultValue={currentLevel ?? ""}
          className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-sky-400"
        >
          <option value="" disabled>
            Select level…
          </option>
          <option value="100">Level 100</option>
          <option value="200">Level 200</option>
          <option value="300">Level 300</option>
          <option value="400">Level 400</option>
        </select>
      </label>
      <Submit />
    </form>
  );
}
