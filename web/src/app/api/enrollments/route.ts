import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER } from "@/lib/term";
import { apiError, positiveInteger, readJson, requireApiSession } from "@/lib/api";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  const requestedStudentId = request.nextUrl.searchParams.get("studentId");
  try {
    if (auth.session.role === "student") { const result = await pool.query(`SELECT e.enrollment_id, e.student_id, c.course_id, c.course_code, c.course_name, c.credits, c.level, e.academic_year, e.semester, e.enrollment_date, e.grade, e.status FROM academic.enrollments e JOIN academic.courses c ON c.course_id=e.course_id WHERE e.student_id=$1 ORDER BY e.academic_year DESC, c.course_code`, [auth.session.studentId]); return NextResponse.json({ enrollments: result.rows }); }
    if (auth.session.role === "lecturer") { const result = await pool.query(`SELECT e.enrollment_id, e.student_id, c.course_id, c.course_code, c.course_name, e.academic_year, e.semester, e.grade, e.status FROM academic.enrollments e JOIN academic.courses c ON c.course_id=e.course_id JOIN academic.lecturer_course_assignments a ON a.course_id=e.course_id AND a.academic_year=e.academic_year AND a.semester=e.semester WHERE a.lecturer_id=$1 ORDER BY c.course_code, e.student_id`, [auth.session.lecturerId]); return NextResponse.json({ enrollments: result.rows }); }
    const result = await pool.query(`SELECT enrollment_id, student_id, course_id, academic_year, semester, enrollment_date, grade, status FROM academic.enrollments ${requestedStudentId ? "WHERE student_id = $1" : ""} ORDER BY enrollment_id DESC`, requestedStudentId ? [requestedStudentId] : []); return NextResponse.json({ enrollments: result.rows });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; if (auth.session.role !== "student" || !auth.session.studentId) return NextResponse.json({ error: "Only students may enroll themselves." }, { status: 403 });
  const body = await readJson(request); const courseId = positiveInteger(body?.courseId); if (!courseId) return NextResponse.json({ error: "courseId is required." }, { status: 400 });
  try { const result = await pool.query(`INSERT INTO academic.enrollments (student_id, course_id, academic_year, semester, enrollment_date, status) SELECT s.student_id, c.course_id, $3, $4, CURRENT_DATE, 'enrolled' FROM academic.students s JOIN academic.courses c ON c.course_id=$2 WHERE s.student_id=$1 AND c.level=s.level AND EXISTS (SELECT 1 FROM academic.lecturer_course_assignments a WHERE a.course_id=c.course_id AND a.academic_year=$3 AND a.semester=$4) RETURNING enrollment_id, student_id, course_id, academic_year, semester, enrollment_date, status`, [auth.session.studentId, courseId, CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER]); return result.rowCount ? NextResponse.json({ enrollment: result.rows[0] }, { status: 201 }) : NextResponse.json({ error: "Course is not available for your level this term." }, { status: 400 }); } catch (error) { return apiError(error); }
}
