import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { apiError, requireApiSession } from "@/lib/api";

export async function GET() {
  const auth = await requireApiSession(); if (auth.response) return auth.response;
  if (auth.session.role === "lecturer") return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  try {
    const result = await pool.query<{ get_outstanding_fees: Array<{ student_id: string }> }>(`SELECT finance.get_outstanding_fees() AS get_outstanding_fees`);
    const fees = result.rows[0]?.get_outstanding_fees ?? [];
    return NextResponse.json({ outstandingFees: auth.session.role === "admin" ? fees : fees.filter((fee) => fee.student_id === auth.session.studentId) });
  } catch (error) { return apiError(error); }
}
