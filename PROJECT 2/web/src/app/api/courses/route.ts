import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, positiveInteger, readJson, requireAdmin, requireApiSession, text } from "@/lib/api";

export async function GET() {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  try { const result = await pool.query(`SELECT course_id, course_code, course_name, credits, level FROM academic.courses ORDER BY course_code`); return NextResponse.json({ courses: result.rows }); } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  const denied = requireAdmin(auth.session); if (denied) return denied;
  const body = await readJson(request); const courseCode = text(body?.courseCode)?.toUpperCase(); const courseName = text(body?.courseName); const credits = positiveInteger(body?.credits); const level = Number(body?.level);
  if (!courseCode || !courseName || !credits || ![100, 200, 300, 400].includes(level)) return NextResponse.json({ error: "courseCode, courseName, positive credits, and level (100-400) are required." }, { status: 400 });
  try { const result = await pool.query(`INSERT INTO academic.courses (course_code, course_name, credits, level) VALUES ($1,$2,$3,$4) RETURNING course_id, course_code, course_name, credits, level`, [courseCode, courseName, credits, level]); return NextResponse.json({ course: result.rows[0] }, { status: 201 }); } catch (error) { return apiError(error); }
}
