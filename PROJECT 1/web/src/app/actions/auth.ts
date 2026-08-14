"use server";

/**
 * Auth actions — students self-register; lecturers/admins are seeded or created by admin.
 */
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import {
  createSession,
  destroySession,
  homeForRole,
  type UserRole,
} from "@/lib/auth";

export type AuthState = {
  error?: string;
  success?: string;
};

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: parts[0] };
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts[parts.length - 1],
  };
}

/** Public registration is for students only. */
export async function registerAction(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const studentId = String(formData.get("studentId") || "").trim();
  const phone = String(formData.get("phone") || "").trim() || null;
  const level = Number(formData.get("level"));

  if (!fullName || !email || password.length < 6) {
    return { error: "Name, email, and a password (min 6 chars) are required." };
  }
  if (!studentId) {
    return { error: "Student ID is required to register." };
  }
  if (![100, 200, 300, 400].includes(level)) {
    return { error: "Please select your academic level (100–400)." };
  }

  const { firstName, lastName } = splitName(fullName);
  const passwordHash = await bcrypt.hash(password, 10);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT student_id, level FROM academic.students WHERE student_id = $1`,
      [studentId]
    );

    if (existing.rowCount === 0) {
      await client.query(
        `INSERT INTO academic.students
           (student_id, first_name, last_name, email, phone, enrollment_year, level, status)
         VALUES ($1, $2, $3, $4, $5, EXTRACT(YEAR FROM CURRENT_DATE)::int, $6, 'active')`,
        [studentId, firstName, lastName, email, phone, level]
      );
    } else if (!existing.rows[0].level) {
      // Claiming an existing seed student without a level — set it now
      await client.query(
        `UPDATE academic.students SET level = $1 WHERE student_id = $2`,
        [level, studentId]
      );
    }

    const result = await client.query(
      `INSERT INTO auth.users (email, password_hash, full_name, role, student_id)
       VALUES ($1, $2, $3, 'student', $4)
       RETURNING user_id, email, full_name, role, student_id, lecturer_id`,
      [email, passwordHash, fullName, studentId]
    );

    await client.query("COMMIT");

    const row = result.rows[0];
    await createSession({
      userId: row.user_id,
      email: row.email,
      fullName: row.full_name,
      role: row.role as UserRole,
      studentId: row.student_id,
      lecturerId: row.lecturer_id,
    });
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    const message = err instanceof Error ? err.message : "Registration failed.";
    if (message.includes("unique") || message.includes("duplicate")) {
      return { error: "An account with this email or student ID already exists." };
    }
    return { error: message };
  } finally {
    client.release();
  }

  redirect("/student");
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const result = await pool.query(
    `SELECT user_id, email, password_hash, full_name, role, student_id, lecturer_id
     FROM auth.users
     WHERE email = $1`,
    [email]
  );

  if (result.rowCount === 0) {
    return { error: "Invalid email or password." };
  }

  const row = result.rows[0];

  if (row.password_hash === "CHANGE_ME_BCRYPT") {
    return { error: "This account has no password set. Contact the administrator." };
  }

  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) {
    return { error: "Invalid email or password." };
  }

  const role = row.role as UserRole;

  await createSession({
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name,
    role,
    studentId: row.student_id,
    lecturerId: row.lecturer_id,
  });

  redirect(homeForRole(role));
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
