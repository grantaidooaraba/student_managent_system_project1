import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, positiveInteger, readJson, requireApiSession } from "@/lib/api";
type Context = { params: { enrollmentId: string } };

export async function PATCH(request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; const enrollmentId = positiveInteger(params.enrollmentId); const body = await readJson(request);
  if (!enrollmentId || !body) return NextResponse.json({ error: "A valid enrollment ID and JSON body are required." }, { status: 400 });
  try {
    if (auth.session.role === "student") { if (body.status !== "withdrawn") return NextResponse.json({ error: "Students may only withdraw their own enrollment." }, { status: 403 }); const result = await pool.query(`UPDATE academic.enrollments SET status='withdrawn' WHERE enrollment_id=$1 AND student_id=$2 AND status='enrolled' RETURNING enrollment_id, student_id, course_id, status`, [enrollmentId, auth.session.studentId]); return result.rowCount ? NextResponse.json({ enrollment: result.rows[0] }) : NextResponse.json({ error: "Active enrollment not found." }, { status: 404 }); }
    if (auth.session.role === "lecturer") { if (typeof body.grade !== "string" || !body.grade.trim()) return NextResponse.json({ error: "Lecturers may update a non-empty grade only." }, { status: 400 }); const result = await pool.query(`UPDATE academic.enrollments e SET grade=$1 WHERE e.enrollment_id=$2 AND EXISTS (SELECT 1 FROM academic.lecturer_course_assignments a WHERE a.lecturer_id=$3 AND a.course_id=e.course_id AND a.academic_year=e.academic_year AND a.semester=e.semester) RETURNING e.enrollment_id, e.student_id, e.course_id, e.grade, e.status`, [body.grade.trim(), enrollmentId, auth.session.lecturerId]); return result.rowCount ? NextResponse.json({ enrollment: result.rows[0] }) : NextResponse.json({ error: "Enrollment not found in one of your courses." }, { status: 404 }); }
    const status = body.status; const grade = body.grade; if (status !== undefined && !["enrolled", "completed", "withdrawn"].includes(String(status))) return NextResponse.json({ error: "Invalid status." }, { status: 400 }); if (status === undefined && grade === undefined) return NextResponse.json({ error: "Supply status or grade." }, { status: 400 }); const fields: string[] = []; const values: unknown[] = []; if (status !== undefined) { fields.push(`status=$${values.length + 1}`); values.push(status); } if (grade !== undefined) { fields.push(`grade=$${values.length + 1}`); values.push(grade); } values.push(enrollmentId); const result = await pool.query(`UPDATE academic.enrollments SET ${fields.join(", ")} WHERE enrollment_id=$${values.length} RETURNING enrollment_id, student_id, course_id, academic_year, semester, grade, status`, values); return result.rowCount ? NextResponse.json({ enrollment: result.rows[0] }) : NextResponse.json({ error: "Enrollment not found." }, { status: 404 });
  } catch (error) { return apiError(error); }
}

export async function DELETE(_request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; if (auth.session.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 }); const enrollmentId = positiveInteger(params.enrollmentId); if (!enrollmentId) return NextResponse.json({ error: "Invalid enrollment ID." }, { status: 400 });
  try { const result = await pool.query(`DELETE FROM academic.enrollments WHERE enrollment_id=$1 RETURNING enrollment_id`, [enrollmentId]); return result.rowCount ? new NextResponse(null, { status: 204 }) : NextResponse.json({ error: "Enrollment not found." }, { status: 404 }); } catch (error) { return apiError(error); }
}
