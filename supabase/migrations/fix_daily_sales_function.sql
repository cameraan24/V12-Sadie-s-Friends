/*
  # Fix Daily Sales Function

  This migration corrects the `get_daily_sales` function to use the correct column and status for calculating sales.

  ## 1. Changes
  - **Function**: `get_daily_sales(start_date date, end_date date)`
    - **Modification**: The query inside the function was updated to filter by `fulfillment_status = 'Delivered'` instead of the incorrect `status = 'completed'`. This ensures that only completed and delivered orders are counted towards daily sales, aligning the chart with other revenue metrics.

  ## 2. Security
  - No changes to security. The function remains `SECURITY DEFINER` and is granted to `service_role`.
*/

CREATE OR REPLACE FUNCTION get_daily_sales(p_start_date date, p_end_date date)
RETURNS TABLE(day text, total_sales numeric) AS $$
BEGIN
  RETURN QUERY
  WITH days AS (
    SELECT generate_series(p_start_date, p_end_date, '1 day'::interval)::date AS day
  )
  SELECT
    d.day::text,
    COALESCE(SUM(o.total_price), 0) AS total_sales
  FROM days d
  LEFT JOIN orders o ON d.day = o.created_at::date AND o.fulfillment_status = 'Delivered'
  GROUP BY d.day
  ORDER BY d.day;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_daily_sales(date, date) TO service_role;