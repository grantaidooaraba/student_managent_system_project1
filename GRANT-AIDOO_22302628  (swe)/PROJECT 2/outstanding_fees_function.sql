-- =============================================================================
-- Function: finance.get_outstanding_fees()
-- Calculates outstanding fees for EVERY student and returns a JSON array.
-- outstanding = total charged − total paid
-- =============================================================================

CREATE OR REPLACE FUNCTION finance.get_outstanding_fees()
RETURNS JSON
LANGUAGE sql
STABLE
AS $$
    SELECT COALESCE(
        json_agg(row_to_json(t) ORDER BY t.student_id),
        '[]'::json
    )
    FROM (
        SELECT
            s.student_id,
            (s.first_name || ' ' || s.last_name) AS full_name,
            COALESCE(c.total_charged, 0)::numeric(12, 2) AS total_charged,
            COALESCE(p.total_paid, 0)::numeric(12, 2)    AS total_paid,
            (COALESCE(c.total_charged, 0) - COALESCE(p.total_paid, 0))::numeric(12, 2)
                AS outstanding
        FROM academic.students s
        LEFT JOIN (
            SELECT student_id, SUM(amount) AS total_charged
            FROM finance.fee_charges
            GROUP BY student_id
        ) c ON c.student_id = s.student_id
        LEFT JOIN (
            SELECT student_id, SUM(amount) AS total_paid
            FROM finance.fee_payments
            GROUP BY student_id
        ) p ON p.student_id = s.student_id
    ) t;
$$;

-- Quick manual test:
-- SELECT finance.get_outstanding_fees();
