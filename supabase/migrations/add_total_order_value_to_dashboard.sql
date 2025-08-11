/*
      # Update Dashboard Analytics Function with Total Order Value

      This migration enhances the `get_dashboard_analytics` function to include a new metric: `total_order_value`. This provides a view of the total value of all orders placed, regardless of their fulfillment status, which is a key metric requested for the admin dashboard.

      ## 1. Function Modification
      - **`get_dashboard_analytics()`**:
        - **New Field**: Added `total_order_value`, which calculates `SUM(total_price)` across all orders.
        - This is distinct from `total_revenue`, which only sums the value of `Delivered` orders.
        - All other calculations remain unchanged.

      ## 2. Security
      - The function's security model (`SECURITY DEFINER`) and permissions are unchanged.
    */

    CREATE OR REPLACE FUNCTION get_dashboard_analytics()
    RETURNS json AS $$
    DECLARE
      result json;
    BEGIN
      SELECT json_build_object(
        'total_revenue', COALESCE(SUM(CASE WHEN fulfillment_status = 'Delivered' THEN total_price ELSE 0 END), 0),
        'total_order_value', COALESCE(SUM(total_price), 0),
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