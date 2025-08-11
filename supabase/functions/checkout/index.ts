import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.9.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") as string, {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});

// Initialize Supabase client for product lookup
const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_ANON_KEY") ?? ""
);

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // 1. Destructure the cart items from the request body.
    const { cartItems } = await req.json();
    if (!cartItems || !Array.isArray(cartItems)) {
      throw new Error("Missing or invalid `cartItems` in request body");
    }

    const productIds = cartItems.map((item) => item.productId);
    if (productIds.length === 0) {
        return new Response(JSON.stringify({ error: "Cannot checkout with an empty cart." }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
        });
    }

    // 2. Fetch product details from Supabase to ensure prices are correct.
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, images")
      .in("id", productIds);

    if (productsError) throw new Error(`Database error: ${productsError.message}`);
    if (products.length !== productIds.length) {
        const foundIds = products.map(p => p.id);
        const missingIds = productIds.filter(id => !foundIds.includes(id));
        throw new Error(`Could not find the following products: ${missingIds.join(', ')}`);
    }

    // 3. Create the line items for the Stripe Checkout session.
    const line_items = products.map((product) => {
      const cartItem = cartItems.find((item) => item.productId === product.id);
      const color = cartItem?.color || 'Default';
      const image = product.images && product.images.length > 0 ? [product.images[0]] : [];

      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${product.name} (Color: ${color})`,
            images: image,
          },
          unit_amount: Math.round(product.price * 100),
        },
        quantity: cartItem?.quantity || 1,
      };
    });

    let siteUrl = Deno.env.get("SITE_URL")!;
    if (!siteUrl.startsWith('http://') && !siteUrl.startsWith('https://')) {
      siteUrl = `https://${siteUrl}`;
    }

    // 4. Define success and cancel URLs.
    const successUrl = new URL(`/success`, siteUrl).href;
    const cancelUrl = new URL("/cart", siteUrl).href;

    // 5. Create the Stripe Checkout session.
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items,
      success_url: successUrl,
      cancel_url: cancelUrl,
      shipping_address_collection: {
        allowed_countries: ['US', 'CA', 'GB', 'AU'],
      },
      // By omitting `customer_email`, we instruct Stripe to collect it on the Checkout page.
      metadata: {
        cart: JSON.stringify(cartItems.map(item => ({...item, name: products.find(p => p.id === item.productId)?.name }))),
      },
    });

    // 6. Return the session URL to the client for redirection.
    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
