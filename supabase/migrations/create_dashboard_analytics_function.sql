/*
  # Create Dashboard Analytics Function

  This migration creates a new, efficient RPC function to fetch all core dashboard metrics in a single database query. This replaces the previous approach of making multiple individual queries from the Edge Function, reducing latency and the risk of timeouts.

  ## 1. New Function
  - **`get_dashboard_analytics()`**:
    - This function calculates total revenue, sales for the last 24 hours, 7 days, and 30 days, total order count, and counts for each fulfillment status.
    - It uses conditional aggregation to perform all calculations in one pass over the `orders` table.
    - It returns a single `json` object containing all the calculated metrics.

  ## 2. Security
  - The function is created with `SECURITY DEFINER` to allow it to perform aggregate calculations across all orders, bypassing RLS.
  - `EXECUTE` permission is granted to the `service_role` so it can be called from the Edge Function.
*/

CREATE OR REPLACE FUNCTION get_dashboard_analytics()
RETURNS json AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'total_revenue', COALESCE(SUM(CASE WHEN fulfillment_status = 'Delivered' THEN total_price ELSE 0 END), 0),
    'sales_24h', COALESCE(SUM(CASE WHEN fulfillment_status = 'Delivered' AND created_at >= NOW() - INTERVAL '24 hours' THEN total_price ELSE 0 END), 0),
    'sales_7d', COALESCE(SUM(CASE WHEN fulfillment_status = 'Delivered' AND created_at >= NOW() - INTERVAL '7 days' THEN total_price ELSE 0 END), 0),
    'sales_30d', COALESCE(SUM(CASE WHEN fulfillment_status = 'Delivered' AND created_at >= NOW() - INTERVAL '30 days' THEN total_price ELSE 0 END), 0),
    'total_orders', COUNT(id),
    'status_counts', (
      SELECT json_object_agg(fulfillment_status, count)
      FROM (
        SELECT fulfillment_status, COUNT(*) as count
        FROM orders
        GROUP BY fulfillment_status
      ) AS counts
    )
  )
  INTO result
  FROM orders;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_dashboard_analytics() TO service_role;