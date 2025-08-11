/*
      # Create Daily Sales Function

      This migration creates a PostgreSQL function `get_daily_sales` to aggregate sales data by day. This is used by the admin dashboard to power the sales chart.

      ## 1. New Functions
      - `get_daily_sales(start_date date, end_date date)`
        - **Purpose**: Calculates total sales for each day within a given date range.
        - **Returns**: A table with `day` (date) and `total_sales` (numeric).
        - **Logic**: It generates a series of dates from `start_date` to `end_date` and left-joins it with the `orders` table to ensure all days are present, even those with no sales. It sums `total_price` for completed orders.

      ## 2. Security
      - The function is defined with `SECURITY DEFINER` to run with the permissions of the user that defined it (usually `postgres`), but it only selects from the `orders` table, which is safe. It's granted execution rights to the `service_role`, which is used by Supabase Edge Functions.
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
      LEFT JOIN orders o ON d.day = o.created_at::date AND o.status = 'completed'
      GROUP BY d.day
      ORDER BY d.day;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;

    GRANT EXECUTE ON FUNCTION get_daily_sales(date, date) TO service_role;