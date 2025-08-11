import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// CORS headers are now defined directly inside the function
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// This function securely looks up an order by email and a short order ID.

// 1. Initialize Supabase Admin Client to bypass RLS
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

serve(async (req) => {
  // 2. Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 3. Extract email and orderId from the request body
    const { email, orderId } = await req.json()

    if (!email || !orderId) {
      return new Response(JSON.stringify({ error: 'Email and Order ID are required.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    // 4. Fetch all orders for the given email address
    const { data: orders, error: ordersError } = await supabaseAdmin
      .from('orders')
      .select(`
        id,
        created_at,
        total_price,
        status,
        order_items (
          quantity,
          color,
          products (
            name,
            images
          )
        )
      `)
      .eq('customer_email', email)
      .order('created_at', { ascending: false });

    if (ordersError) {
      throw new Error(`Database error: ${ordersError.message}`)
    }

    // 5. Find the specific order by matching the short ID prefix
    // We use .toLowerCase() on the user input to avoid case-sensitivity issues.
    const order = orders.find(o => o.id.startsWith(orderId.toLowerCase()));

    if (!order) {
      return new Response(JSON.stringify({ error: 'Order not found. Please check your email and Order ID.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      })
    }

    // 6. Return the found order
    return new Response(JSON.stringify(order), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('❌ Order Lookup Error:', error.message)
    return new Response(JSON.stringify({ error: 'An internal server error occurred.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
