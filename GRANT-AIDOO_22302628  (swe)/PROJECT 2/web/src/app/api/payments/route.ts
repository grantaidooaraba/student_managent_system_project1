import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, positiveInteger, readJson, requireAdmin, requireApiSession, text } from "@/lib/api";

export async function GET(request: NextRequest) {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  if (auth.session.role === "lecturer") return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const requestedStudentId = request.nextUrl.searchParams.get("studentId");
  const studentId = auth.session.role === "admin" ? requestedStudentId : auth.session.studentId;
  if (!studentId) return NextResponse.json({ error: "studentId is required for administrators." }, { status: 400 });
  try { const result = await pool.query(`SELECT payment_id, student_id, charge_id, amount, payment_date, payment_method, reference_number FROM finance.fee_payments WHERE student_id = $1 ORDER BY payment_date DESC, payment_id DESC`, [studentId]); return NextResponse.json({ payments: result.rows }); } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  const auth = await requireApiSession(); if (auth.response) return auth.response; const denied = requireAdmin(auth.session); if (denied) return denied;
  const body = await readJson(request); const studentId = text(body?.studentId); const amount = Number(body?.amount); const method = text(body?.paymentMethod); const chargeId = body?.chargeId === undefined ? null : positiveInteger(body.chargeId);
  if (!studentId || !(amount > 0) || !["cash", "bank_transfer", "mobile_money"].includes(method ?? "") || (body?.chargeId !== undefined && !chargeId)) return NextResponse.json({ error: "studentId, positive amount, and a valid paymentMethod are required." }, { status: 400 });
  try { const result = await pool.query(`INSERT INTO finance.fee_payments (student_id, charge_id, amount, payment_date, payment_method, reference_number) VALUES ($1,$2,$3,COALESCE($4::date,CURRENT_DATE),$5,$6) RETURNING payment_id, student_id, charge_id, amount, payment_date, payment_method, reference_number`, [studentId, chargeId, amount, text(body?.paymentDate), method, text(body?.referenceNumber)]); return NextResponse.json({ payment: result.rows[0] }, { status: 201 }); } catch (error) { return apiError(error); }
}
