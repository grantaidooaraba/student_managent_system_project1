import Link from "next/link";

/** Landing — register / login, then role-based dashboards. */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="mb-3 text-sm uppercase tracking-[0.2em] text-sky-400">
        Computer Engineering Department
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Student Management
      </h1>
      <p className="mt-4 max-w-xl text-lg text-slate-300">
        Three portals after login: <strong className="text-white">Student</strong>,{" "}
        <strong className="text-white">Lecturer</strong>, and{" "}
        <strong className="text-white">Administrator</strong>.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/login"
          className="rounded-lg bg-sky-500 px-6 py-3 font-medium text-slate-950 transition hover:bg-sky-400"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-lg border border-slate-500 px-6 py-3 font-medium text-slate-100 transition hover:border-sky-400 hover:text-sky-300"
        >
          Student register
        </Link>
      </div>

      <div className="mt-12 space-y-3 rounded-xl bg-slate-800/50 p-5 text-sm text-slate-300 ring-1 ring-slate-700">
        <p className="font-medium text-white">Demo logins</p>
        <p>
          <span className="text-slate-500">Admin:</span> admin@uni.edu / admin123
        </p>
        <p>
          <span className="text-slate-500">Lecturer:</span> kwesi.boateng@uni.edu / lect123
        </p>
        <p>
          <span className="text-slate-500">Student:</span> use Register (new Student ID + password)
        </p>
      </div>
    </main>
  );
}
