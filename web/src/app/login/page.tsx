"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { loginAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-sky-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
    >
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useFormState(loginAction, initial);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold text-white">Login</h1>
      <p className="mt-2 text-slate-400">
        Use the account you registered for this system.
      </p>

      <form action={formAction} className="mt-8 space-y-4 rounded-xl bg-slate-800/70 p-6 shadow-xl ring-1 ring-slate-700">
        {state.error && (
          <p className="rounded-md bg-red-500/15 px-3 py-2 text-sm text-red-300">
            {state.error}
          </p>
        )}
        <label className="block text-sm text-slate-300">
          Email
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-sky-400"
          />
        </label>
        <label className="block text-sm text-slate-300">
          Password
          <input
            name="password"
            type="password"
            required
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-sky-400"
          />
        </label>
        <SubmitButton />
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        No account?{" "}
        <Link href="/register" className="text-sky-400 hover:underline">
          Register
        </Link>
      </p>
    </main>
  );
}
