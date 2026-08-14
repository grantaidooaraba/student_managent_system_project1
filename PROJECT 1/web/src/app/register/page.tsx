"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { registerAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-emerald-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
    >
      {pending ? "Creating account…" : "Create account"}
    </button>
  );
}

export default function RegisterPage() {
  const [state, formAction] = useFormState(registerAction, initial);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold text-white">Student register</h1>
      <p className="mt-2 text-slate-400">
        Create your student account. Lecturers and administrators are set up by
        the department — they login with the credentials they are given.
      </p>

      <form action={formAction} className="mt-8 space-y-4 rounded-xl bg-slate-800/70 p-6 shadow-xl ring-1 ring-slate-700">
        {state.error && (
          <p className="rounded-md bg-red-500/15 px-3 py-2 text-sm text-red-300">
            {state.error}
          </p>
        )}
        <label className="block text-sm text-slate-300">
          Student ID
          <input
            name="studentId"
            type="text"
            required
            placeholder="22302628"
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-400"
          />
        </label>
        <label className="block text-sm text-slate-300">
          Full name
          <input
            name="fullName"
            type="text"
            required
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-400"
          />
        </label>
        <label className="block text-sm text-slate-300">
          Email
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-400"
          />
        </label>
        <label className="block text-sm text-slate-300">
          Academic level
          <select
            name="level"
            required
            defaultValue=""
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-400"
          >
            <option value="" disabled>
              Select your level…
            </option>
            <option value="100">Level 100</option>
            <option value="200">Level 200</option>
            <option value="300">Level 300</option>
            <option value="400">Level 400</option>
          </select>
        </label>
        <label className="block text-sm text-slate-300">
          Phone (optional)
          <input
            name="phone"
            type="tel"
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-400"
          />
        </label>
        <label className="block text-sm text-slate-300">
          Password (min 6 characters)
          <input
            name="password"
            type="password"
            minLength={6}
            required
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-400"
          />
        </label>
        <SubmitButton />
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already registered?{" "}
        <Link href="/login" className="text-sky-400 hover:underline">
          Login
        </Link>
      </p>
    </main>
  );
}
