import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, positiveInteger, readJson, requireAdmin, requireApiSession, text, validSemesters } from "@/lib/api";

export async function GET() {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  if (auth.session.role === "student") return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  try { const result = await pool.query(`SELECT assignment_id, lecturer_id, course_id, academic_year, semester, role FROM academic.lecturer_course_assignments ${auth.session.role === "lecturer" ? "WHERE lecturer_id=$1" : ""} ORDER BY assignment_id`, auth.session.role === "lecturer" ? [auth.session.lecturerId] : []); return NextResponse.json({ assignments: result.rows }); } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; const denied = requireAdmin(auth.session); if (denied) return denied; const body = await readJson(request); const lecturerId=text(body?.lecturerId); const courseId=positiveInteger(body?.courseId); const academicYear=text(body?.academicYear); const semester=text(body?.semester); const role=text(body?.role) ?? "primary";
  if (!lecturerId || !courseId || !academicYear || !semester || !validSemesters.has(semester) || !["primary","co-lecturer"].includes(role)) return NextResponse.json({ error: "lecturerId, courseId, academicYear, semester, and valid role are required." }, { status: 400 });
  try { const result=await pool.query(`INSERT INTO academic.lecturer_course_assignments (lecturer_id,course_id,academic_year,semester,role) VALUES ($1,$2,$3,$4,$5) RETURNING assignment_id,lecturer_id,course_id,academic_year,semester,role`,[lecturerId,courseId,academicYear,semester,role]); return NextResponse.json({assignment:result.rows[0]},{status:201}); } catch(error){return apiError(error);}
}
