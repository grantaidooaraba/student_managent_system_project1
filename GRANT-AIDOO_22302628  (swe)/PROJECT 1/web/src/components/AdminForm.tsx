"use client";

import { useFormState, useFormStatus } from "react-dom";
import type { AdminState } from "@/app/actions/admin";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-60"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

const field =
  "mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-sky-400";

type Props = {
  title: string;
  action: (prev: AdminState, formData: FormData) => Promise<AdminState>;
  submitLabel: string;
  children: React.ReactNode;
};

/** Small reusable admin form with success/error feedback. */
export function AdminForm({ title, action, submitLabel, children }: Props) {
  const [state, formAction] = useFormState(action, {} as AdminState);

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-xl bg-slate-900/50 p-4 ring-1 ring-slate-700"
    >
      <h3 className="font-medium text-white">{title}</h3>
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
      {children}
      <Submit label={submitLabel} />
    </form>
  );
}

export { field as adminFieldClass };
