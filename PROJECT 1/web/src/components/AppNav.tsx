import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import type { UserRole } from "@/lib/auth";

type NavProps = {
  fullName: string;
  role: UserRole;
};

const titles: Record<UserRole, string> = {
  student: "Student portal",
  lecturer: "Lecturer portal",
  admin: "Management portal",
};

export function AppNav({ fullName, role }: NavProps) {
  const home =
    role === "admin" ? "/admin" : role === "lecturer" ? "/lecturer" : "/student";

  return (
    <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-6">
      <div>
        <p className="text-sm uppercase tracking-[0.15em] text-sky-400">
          {titles[role]}
        </p>
        <p className="mt-1 text-lg font-medium text-white">{fullName}</p>
      </div>
      <nav className="flex flex-wrap items-center gap-3 text-sm">
        <Link
          href={home}
          className="rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800"
        >
          Dashboard
        </Link>
        {role === "student" && (
          <Link
            href="/student/register-courses"
            className="rounded-lg px-3 py-2 text-slate-200 hover:bg-slate-800"
          >
            Register courses
          </Link>
        )}
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-lg border border-slate-600 px-3 py-2 text-slate-200 transition hover:border-red-400 hover:text-red-300"
          >
            Logout
          </button>
        </form>
      </nav>
    </header>
  );
}
