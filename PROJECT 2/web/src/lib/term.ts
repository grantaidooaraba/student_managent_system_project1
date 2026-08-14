/**
 * Current registration term — students may only enroll for this term.
 * Change these when a new semester opens.
 */
export const CURRENT_ACADEMIC_YEAR = "2025/2026";
export const CURRENT_SEMESTER = "First" as const;

export type Semester = "First" | "Second" | "Summer";
