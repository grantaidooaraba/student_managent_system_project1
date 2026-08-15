import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "@/lib/auth";

export type ApiSessionResult =
  | { session: SessionUser; response?: never }
  | { session?: never; response: NextResponse };

/** Require a signed application session for an API route. */
export async function requireApiSession(): Promise<ApiSessionResult> {
  const session = await getSession();
  if (!session) {
    return { response: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  }
  return { session };
}

export function requireAdmin(session: SessionUser): NextResponse | null {
  return session.role === "admin"
    ? null
    : NextResponse.json({ error: "Administrator access required." }, { status: 403 });
}

export function apiError(error: unknown) {
  console.error("API request failed", error);
  return NextResponse.json({ error: "The request could not be completed." }, { status: 500 });
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function positiveInteger(value: unknown): number | null {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

export const validSemesters = new Set(["First", "Second", "Summer"]);
