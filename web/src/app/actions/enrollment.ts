"use server";

/**
 * Student course enrollment — current term + matching academic level only.
 */
import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER } from "@/lib/term";

export type EnrollState = {
  error?: string;
  success?: string;
};

/** Enroll the logged-in student in a selected course. */
export async function enrollCourseAction(
  _prev: EnrollState,
  formData: FormData
): Promise<EnrollState> {
  const session = await getSession();
  if (!session?.studentId) {
    return { error: "You must be logged in as a student to enroll." };
  }

  const courseId = Number(formData.get("courseId"));
  if (!courseId) {
    return { error: "Please select a course." };
  }

  // Always verify the student still exists (session can go stale after DB resets)
  const studentRes = await pool.query(
    `SELECT student_id, level FROM academic.students WHERE student_id = $1`,
    [session.studentId]
  );

  if (studentRes.rowCount === 0) {
    return {
      error:
        "Your student profile was not found in the database. Please log out and register/login again.",
    };
  }

  const student = studentRes.rows[0];
  if (!student.level) {
    return {
      error: "Set your academic level on your profile before enrolling in courses.",
    };
  }

  // Course must exist, match student level, and be offered this semester
  const courseRes = await pool.query(
    `SELECT c.course_id, c.course_code, c.level
     FROM academic.courses c
     WHERE c.course_id = $1
       AND c.level = $2
       AND EXISTS (
         SELECT 1
         FROM academic.lecturer_course_assignments a
         WHERE a.course_id = c.course_id
           AND a.academic_year = $3
           AND a.semester = $4
       )`,
    [courseId, student.level, CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER]
  );

  if (courseRes.rowCount === 0) {
    return {
      error:
        "That course is not available for your level in the current semester.",
    };
  }

  try {
    await pool.query(
      `INSERT INTO academic.enrollments
         (student_id, course_id, academic_year, semester, enrollment_date, status)
       VALUES ($1, $2, $3, $4, CURRENT_DATE, 'enrolled')`,
      [session.studentId, courseId, CURRENT_ACADEMIC_YEAR, CURRENT_SEMESTER]
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Enrollment failed.";
    if (message.includes("unique") || message.includes("duplicate")) {
      return { error: "You are already enrolled in this course for this term." };
    }
    if (message.includes("enrollments_student_id_fkey")) {
      return {
        error:
          "Your student profile is missing. Please log out and register again.",
      };
    }
    return { error: message };
  }

  revalidatePath("/student");
  revalidatePath("/student/register-courses");
  return {
    success: `Registered for ${courseRes.rows[0].course_code} (${CURRENT_SEMESTER} ${CURRENT_ACADEMIC_YEAR}).`,
  };
}

/** Withdraw from a course enrollment (own enrollments only). */
export async function withdrawCourseAction(formData: FormData) {
  const session = await getSession();
  if (!session?.studentId) return;

  const enrollmentId = Number(formData.get("enrollmentId"));
  if (!enrollmentId) return;

  await pool.query(
    `UPDATE academic.enrollments
     SET status = 'withdrawn'
     WHERE enrollment_id = $1 AND student_id = $2`,
    [enrollmentId, session.studentId]
  );

  revalidatePath("/student");
  revalidatePath("/student/register-courses");
}

/** Let a student set/update their academic level (100–400). */
export async function updateStudentLevelAction(
  _prev: EnrollState,
  formData: FormData
): Promise<EnrollState> {
  const session = await getSession();
  if (!session?.studentId) {
    return { error: "Not logged in as a student." };
  }

  const level = Number(formData.get("level"));
  if (![100, 200, 300, 400].includes(level)) {
    return { error: "Choose a valid level (100, 200, 300, or 400)." };
  }

  const result = await pool.query(
    `UPDATE academic.students SET level = $1 WHERE student_id = $2 RETURNING student_id`,
    [level, session.studentId]
  );

  if (result.rowCount === 0) {
    return {
      error:
        "Your student profile was not found. Please log out and register again.",
    };
  }

  revalidatePath("/student");
  return { success: `Level set to ${level}.` };
}
