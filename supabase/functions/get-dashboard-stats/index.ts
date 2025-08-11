import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgoDateOnly = thirtyDaysAgo.toISOString().split('T')[0];
    const nowDateOnly = now.toISOString().split('T')[0];

    const [
      analyticsResult,
      recentOrdersResult,
      dailySalesResult
    ] = await Promise.all([
      supabaseAdmin.rpc('get_dashboard_analytics'),
      supabaseAdmin.from('orders').select('id, customer_name, total_price, created_at, fulfillment_status').order('created_at', { ascending: false }).limit(5),
      supabaseAdmin.rpc('get_daily_sales', { p_start_date: thirtyDaysAgoDateOnly, p_end_date: nowDateOnly })
    ]);

    const errors = [
      analyticsResult.error,
      recentOrdersResult.error,
      dailySalesResult.error
    ].filter(Boolean);

    if (errors.length > 0) {
      console.error('Error fetching dashboard stats:', errors);
      throw new Error(errors.map(e => e.message).join('; '));
    }

    const analytics = analyticsResult.data || {};
    const statusCounts = analytics.status_counts || {};

    const data = {
      totalRevenue: analytics.total_revenue ?? 0,
      totalOrderValue: analytics.total_order_value ?? 0,
      sales24h: analytics.sales_24h ?? 0,
      sales7d: analytics.sales_7d ?? 0,
      sales30d: analytics.sales_30d ?? 0,
      totalOrders: analytics.total_orders ?? 0,
      statusCounts: {
        Processing: statusCounts.Processing ?? 0,
        Shipped: statusCounts.Shipped ?? 0,
        Delivered: statusCounts.Delivered ?? 0,
        Cancelled: statusCounts.Cancelled ?? 0,
      },
      recentOrders: recentOrdersResult.data ?? [],
      dailySales: dailySalesResult.data ?? [],
    };

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Critical error in get-dashboard-stats function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
