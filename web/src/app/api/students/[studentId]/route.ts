import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, readJson, requireAdmin, requireApiSession, text } from "@/lib/api";

type Context = { params: { studentId: string } };
const columns = ["first_name", "last_name", "email", "phone", "date_of_birth", "gender", "address", "enrollment_year", "level", "status"] as const;

export async function GET(_request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  if (auth.session.role !== "admin" && !(auth.session.role === "student" && auth.session.studentId === params.studentId)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  try {
    const result = await pool.query(`SELECT student_id, first_name, last_name, email, phone, date_of_birth, gender, address, enrollment_year, level, status FROM academic.students WHERE student_id = $1`, [params.studentId]);
    return result.rowCount ? NextResponse.json({ student: result.rows[0] }) : NextResponse.json({ error: "Student not found." }, { status: 404 });
  } catch (error) { return apiError(error); }
}

export async function PATCH(request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  const ownRecord = auth.session.role === "student" && auth.session.studentId === params.studentId;
  if (auth.session.role !== "admin" && !ownRecord) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const body = await readJson(request); if (!body) return NextResponse.json({ error: "A JSON object is required." }, { status: 400 });
  const allowed = ownRecord ? ["phone", "address"] as const : columns;
  const updates = allowed.filter((column) => body[column] !== undefined);
  if (!updates.length) return NextResponse.json({ error: "No permitted fields supplied." }, { status: 400 });
  if (body.level !== undefined && ![100, 200, 300, 400].includes(Number(body.level))) return NextResponse.json({ error: "level must be 100, 200, 300, or 400." }, { status: 400 });
  if (body.status !== undefined && !["active", "graduated", "suspended"].includes(String(body.status))) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const values = updates.map((column) => column === "email" ? text(body[column])?.toLowerCase() : body[column]);
  try {
    const result = await pool.query(`UPDATE academic.students SET ${updates.map((column, index) => `${column} = $${index + 1}`).join(", ")} WHERE student_id = $${updates.length + 1} RETURNING student_id, first_name, last_name, email, phone, date_of_birth, gender, address, enrollment_year, level, status`, [...values, params.studentId]);
    return result.rowCount ? NextResponse.json({ student: result.rows[0] }) : NextResponse.json({ error: "Student not found." }, { status: 404 });
  } catch (error) { return apiError(error); }
}

export async function DELETE(_request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  const denied = requireAdmin(auth.session); if (denied) return denied;
  try { const result = await pool.query(`DELETE FROM academic.students WHERE student_id = $1 RETURNING student_id`, [params.studentId]); return result.rowCount ? new NextResponse(null, { status: 204 }) : NextResponse.json({ error: "Student not found." }, { status: 404 }); } catch (error) { return apiError(error); }
}
