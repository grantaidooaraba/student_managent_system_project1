import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, positiveInteger, readJson, requireAdmin, requireApiSession, text } from "@/lib/api";
type Context = { params: { courseId: string } };

export async function GET(_request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  try { const result = await pool.query(`SELECT course_id, course_code, course_name, credits, level FROM academic.courses WHERE course_id = $1`, [positiveInteger(params.courseId)]); return result.rowCount ? NextResponse.json({ course: result.rows[0] }) : NextResponse.json({ error: "Course not found." }, { status: 404 }); } catch (error) { return apiError(error); }
}

export async function PATCH(request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  const denied = requireAdmin(auth.session); if (denied) return denied;
  const courseId = positiveInteger(params.courseId); const body = await readJson(request); if (!courseId || !body) return NextResponse.json({ error: "A valid course ID and JSON body are required." }, { status: 400 });
  const fields: Array<[string, unknown]> = [["course_code", text(body.courseCode)?.toUpperCase()], ["course_name", text(body.courseName)], ["credits", body.credits === undefined ? undefined : positiveInteger(body.credits)], ["level", body.level === undefined ? undefined : Number(body.level)]];
  const updates = fields.filter(([, value]) => value !== undefined); if (!updates.length || updates.some(([field, value]) => (field === "credits" && !value) || (field === "level" && ![100,200,300,400].includes(Number(value))))) return NextResponse.json({ error: "Supply valid courseCode, courseName, credits, or level." }, { status: 400 });
  try { const result = await pool.query(`UPDATE academic.courses SET ${updates.map(([field], i) => `${field} = $${i + 1}`).join(", ")} WHERE course_id = $${updates.length + 1} RETURNING course_id, course_code, course_name, credits, level`, [...updates.map(([, value]) => value), courseId]); return result.rowCount ? NextResponse.json({ course: result.rows[0] }) : NextResponse.json({ error: "Course not found." }, { status: 404 }); } catch (error) { return apiError(error); }
}

export async function DELETE(_request: Request, { params }: Context) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; const denied = requireAdmin(auth.session); if (denied) return denied;
  const courseId = positiveInteger(params.courseId); if (!courseId) return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  try { const result = await pool.query(`DELETE FROM academic.courses WHERE course_id = $1 RETURNING course_id`, [courseId]); return result.rowCount ? new NextResponse(null, { status: 204 }) : NextResponse.json({ error: "Course not found." }, { status: 404 }); } catch (error) { return apiError(error); }
}
