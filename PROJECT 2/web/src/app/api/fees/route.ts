import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, positiveInteger, readJson, requireAdmin, requireApiSession, text, validSemesters } from "@/lib/api";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; if (auth.session.role === "lecturer") return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const requestedStudentId = request.nextUrl.searchParams.get("studentId"); const studentId = auth.session.role === "admin" ? requestedStudentId : auth.session.studentId;
  if (!studentId) return NextResponse.json({ error: "studentId is required for administrators." }, { status: 400 });
  try { const result = await pool.query(`SELECT c.charge_id, c.student_id, c.fee_type_id, f.name AS fee_type, c.amount, c.academic_year, c.semester, c.due_date, c.description FROM finance.fee_charges c JOIN finance.fee_types f ON f.fee_type_id = c.fee_type_id WHERE c.student_id = $1 ORDER BY c.due_date DESC NULLS LAST, c.charge_id DESC`, [studentId]); return NextResponse.json({ charges: result.rows }); } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; const denied = requireAdmin(auth.session); if (denied) return denied;
  const body = await readJson(request); const studentId = text(body?.studentId); const feeTypeId = positiveInteger(body?.feeTypeId); const amount = Number(body?.amount); const academicYear = text(body?.academicYear); const semester = text(body?.semester);
  if (!studentId || !feeTypeId || !(amount >= 0) || !academicYear || !semester || !validSemesters.has(semester)) return NextResponse.json({ error: "studentId, feeTypeId, non-negative amount, academicYear, and valid semester are required." }, { status: 400 });
  try { const result = await pool.query(`INSERT INTO finance.fee_charges (student_id, fee_type_id, amount, academic_year, semester, due_date, description) VALUES ($1,$2,$3,$4,$5,$6::date,$7) RETURNING charge_id, student_id, fee_type_id, amount, academic_year, semester, due_date, description`, [studentId, feeTypeId, amount, academicYear, semester, text(body?.dueDate), text(body?.description)]); return NextResponse.json({ charge: result.rows[0] }, { status: 201 }); } catch (error) { return apiError(error); }
}
