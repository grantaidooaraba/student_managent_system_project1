/**
 * Protect role-specific areas and send users to the right home page.
 */
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "sms_session";

function homeForRole(role: string | null) {
  if (role === "admin") return "/admin";
  if (role === "lecturer") return "/lecturer";
  return "/student";
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isStudent = pathname.startsWith("/student") || pathname.startsWith("/dashboard");
  const isLecturer = pathname.startsWith("/lecturer");
  const isAdmin =
    pathname.startsWith("/admin") || pathname.startsWith("/management");

  let valid = false;
  let role: string | null = null;

  if (token) {
    try {
      const secret = new TextEncoder().encode(
        process.env.SESSION_SECRET || "ceng-student-mgmt-dev-secret-change-me"
      );
      const { payload } = await jwtVerify(token, secret);
      valid = true;
      role = (payload.role as string) ?? null;
    } catch {
      valid = false;
    }
  }

  if ((isStudent || isLecturer || isAdmin) && !valid) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (valid) {
    // Role gates
    if (isAdmin && role !== "admin") {
      return NextResponse.redirect(new URL(homeForRole(role), request.url));
    }
    if (isLecturer && role !== "lecturer") {
      return NextResponse.redirect(new URL(homeForRole(role), request.url));
    }
    if (isStudent && role !== "student") {
      return NextResponse.redirect(new URL(homeForRole(role), request.url));
    }

    // Legacy paths
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/management")) {
      return NextResponse.redirect(new URL(homeForRole(role), request.url));
    }

    if (isAuthPage) {
      return NextResponse.redirect(new URL(homeForRole(role), request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/student/:path*",
    "/lecturer/:path*",
    "/admin/:path*",
    "/dashboard/:path*",
    "/management/:path*",
    "/login",
    "/register",
  ],
};
