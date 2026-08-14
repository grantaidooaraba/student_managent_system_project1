"use server";

/**
 * Administrator-only mutations (department office / academic affairs).
 */
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/auth";

export type AdminState = { error?: string; success?: string };

async function requireAdmin(): Promise<AdminState | null> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return { error: "Administrator access required." };
  }
  return null;
}

function refresh() {
  revalidatePath("/admin");
}

export async function adminAddStudent(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const studentId = String(formData.get("studentId") || "").trim();
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim() || null;
  const address = String(formData.get("address") || "").trim() || null;
  const level = Number(formData.get("level"));

  if (!studentId || !firstName || !lastName || !email) {
    return { error: "Student ID, name, and email are required." };
  }
  if (![100, 200, 300, 400].includes(level)) {
    return { error: "Select academic level (100–400)." };
  }

  try {
    await pool.query(
      `INSERT INTO academic.students
         (student_id, first_name, last_name, email, phone, address, enrollment_year, level, status)
       VALUES ($1,$2,$3,$4,$5,$6, EXTRACT(YEAR FROM CURRENT_DATE)::int, $7, 'active')`,
      [studentId, firstName, lastName, email, phone, address, level]
    );
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Could not add student." };
  }

  refresh();
  return { success: `Student ${studentId} added.` };
}

export async function adminAddCourse(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const courseCode = String(formData.get("courseCode") || "").trim().toUpperCase();
  const courseName = String(formData.get("courseName") || "").trim();
  const credits = Number(formData.get("credits"));
  const level = Number(formData.get("level")) || null;

  if (!courseCode || !courseName || !credits) {
    return { error: "Course code, name, and credits are required." };
  }

  try {
    await pool.query(
      `INSERT INTO academic.courses (course_code, course_name, credits, level)
       VALUES ($1, $2, $3, $4)`,
      [courseCode, courseName, credits, level]
    );
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Could not add course." };
  }

  refresh();
  return { success: `Course ${courseCode} created.` };
}

export async function adminAddLecturer(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const lecturerId = String(formData.get("lecturerId") || "").trim().toUpperCase();
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim() || null;
  const title = String(formData.get("title") || "").trim() || "Dr";
  const password = String(formData.get("password") || "").trim();

  if (!lecturerId || !firstName || !lastName || !email) {
    return { error: "Lecturer ID, name, and email are required." };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO academic.lecturers
         (lecturer_id, first_name, last_name, email, phone, title, department)
       VALUES ($1,$2,$3,$4,$5,$6,'Computer Engineering')`,
      [lecturerId, firstName, lastName, email, phone, title]
    );

    // Optional login account for the lecturer
    if (password.length >= 6) {
      const hash = await bcrypt.hash(password, 10);
      await client.query(
        `INSERT INTO auth.users (email, password_hash, full_name, role, lecturer_id)
         VALUES ($1, $2, $3, 'lecturer', $4)`,
        [email, hash, `${firstName} ${lastName}`, lecturerId]
      );
    }

    await client.query("COMMIT");
  } catch (e: unknown) {
    await client.query("ROLLBACK");
    return { error: e instanceof Error ? e.message : "Could not add lecturer." };
  } finally {
    client.release();
  }

  refresh();
  return { success: `Lecturer ${lecturerId} added.` };
}

export async function adminAddTa(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const taId = String(formData.get("taId") || "").trim().toUpperCase();
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim() || null;

  if (!taId || !firstName || !lastName || !email) {
    return { error: "TA ID, name, and email are required." };
  }

  try {
    await pool.query(
      `INSERT INTO academic.teaching_assistants (ta_id, first_name, last_name, email, phone)
       VALUES ($1,$2,$3,$4,$5)`,
      [taId, firstName, lastName, email, phone]
    );
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Could not add TA." };
  }

  refresh();
  return { success: `TA ${taId} added.` };
}

export async function adminRecordPayment(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const studentId = String(formData.get("studentId") || "").trim();
  const amount = Number(formData.get("amount"));
  const method = String(formData.get("paymentMethod") || "mobile_money");
  const reference = String(formData.get("reference") || "").trim() || null;
  const chargeIdRaw = String(formData.get("chargeId") || "").trim();
  const chargeId = chargeIdRaw ? Number(chargeIdRaw) : null;

  if (!studentId || !(amount > 0)) {
    return { error: "Student ID and a positive amount are required." };
  }

  try {
    await pool.query(
      `INSERT INTO finance.fee_payments
         (student_id, charge_id, amount, payment_date, payment_method, reference_number)
       VALUES ($1, $2, $3, CURRENT_DATE, $4, $5)`,
      [studentId, chargeId, amount, method, reference]
    );
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Could not record payment." };
  }

  refresh();
  return { success: `Payment of GH₵ ${amount} recorded for ${studentId}.` };
}

export async function adminAssignLecturerCourse(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const lecturerId = String(formData.get("lecturerId") || "").trim();
  const courseId = Number(formData.get("courseId"));
  const year = String(formData.get("academicYear") || "2025/2026");
  const semester = String(formData.get("semester") || "First");
  const role = String(formData.get("role") || "primary");

  if (!lecturerId || !courseId) {
    return { error: "Lecturer and course are required." };
  }

  try {
    await pool.query(
      `INSERT INTO academic.lecturer_course_assignments
         (lecturer_id, course_id, academic_year, semester, role)
       VALUES ($1, $2, $3, $4, $5)`,
      [lecturerId, courseId, year, semester, role]
    );
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Assignment failed." };
  }

  refresh();
  return { success: "Lecturer assigned to course." };
}

export async function adminAssignLecturerTa(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const lecturerId = String(formData.get("lecturerId") || "").trim();
  const taId = String(formData.get("taId") || "").trim();
  const courseId = Number(formData.get("courseId"));
  const year = String(formData.get("academicYear") || "2025/2026");
  const semester = String(formData.get("semester") || "First");

  if (!lecturerId || !taId || !courseId) {
    return { error: "Lecturer, TA, and course are required." };
  }

  try {
    await pool.query(
      `INSERT INTO academic.lecturer_ta_assignments
         (lecturer_id, ta_id, course_id, academic_year, semester, assigned_date)
       VALUES ($1, $2, $3, $4, $5, CURRENT_DATE)`,
      [lecturerId, taId, courseId, year, semester]
    );
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "TA assignment failed." };
  }

  refresh();
  return { success: "TA assigned to lecturer/course." };
}

export async function adminAddFeeCharge(
  _p: AdminState,
  formData: FormData
): Promise<AdminState> {
  const denied = await requireAdmin();
  if (denied) return denied;

  const studentId = String(formData.get("studentId") || "").trim();
  const feeTypeId = Number(formData.get("feeTypeId"));
  const amount = Number(formData.get("amount"));
  const year = String(formData.get("academicYear") || "2025/2026");
  const semester = String(formData.get("semester") || "First");

  if (!studentId || !feeTypeId || !(amount >= 0)) {
    return { error: "Student, fee type, and amount are required." };
  }

  try {
    await pool.query(
      `INSERT INTO finance.fee_charges
         (student_id, fee_type_id, amount, academic_year, semester, due_date, description)
       VALUES ($1, $2, $3, $4, $5, CURRENT_DATE + 30, 'Charge recorded by admin')`,
      [studentId, feeTypeId, amount, year, semester]
    );
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Could not add charge." };
  }

  refresh();
  return { success: `Fee charge added for ${studentId}.` };
}
