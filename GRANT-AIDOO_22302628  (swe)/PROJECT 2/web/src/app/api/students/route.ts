import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, readJson, requireAdmin, requireApiSession, text } from "@/lib/api";

export async function GET() {
  const auth = await requireApiSession();
  if (auth.response) return auth.response;
  const denied = requireAdmin(auth.session);
  if (denied) return denied;
  try {
    const result = await pool.query(`SELECT student_id, first_name, last_name, email, phone, date_of_birth, gender, address, enrollment_year, level, status FROM academic.students ORDER BY student_id`);
    return NextResponse.json({ students: result.rows });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  const auth = await requireApiSession();
  if (auth.response) return auth.response;
  const denied = requireAdmin(auth.session);
  if (denied) return denied;
  const body = await readJson(request);
  const studentId = text(body?.studentId);
  const firstName = text(body?.firstName);
  const lastName = text(body?.lastName);
  const email = text(body?.email)?.toLowerCase();
  const level = Number(body?.level);
  if (!studentId || !firstName || !lastName || !email || ![100, 200, 300, 400].includes(level)) {
    return NextResponse.json({ error: "studentId, firstName, lastName, email, and level (100-400) are required." }, { status: 400 });
  }
  try {
    const result = await pool.query(
      `INSERT INTO academic.students (student_id, first_name, last_name, email, phone, address, enrollment_year, level, status)
       VALUES ($1,$2,$3,$4,$5,$6,EXTRACT(YEAR FROM CURRENT_DATE)::int,$7,COALESCE($8,'active'))
       RETURNING student_id, first_name, last_name, email, phone, address, enrollment_year, level, status`,
      [studentId, firstName, lastName, email, text(body?.phone), text(body?.address), level, text(body?.status)]
    );
    return NextResponse.json({ student: result.rows[0] }, { status: 201 });
  } catch (error) { return apiError(error); }
}
