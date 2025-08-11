import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
    import Stripe from 'https://esm.sh/stripe@14.9.0?target=deno'
    import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
    import { Resend } from 'https://esm.sh/resend@3.2.0'

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    };

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    })
    const cryptoProvider = Stripe.createSubtleCryptoProvider()
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SIGNING_SECRET')!

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const resend = new Resend(Deno.env.get('RESEND_API_KEY')!)

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(amount)
    }

    serve(async (req) => {
      const body = await req.text()
      const signature = req.headers.get('stripe-signature')!

      try {
        const event = await stripe.webhooks.constructEventAsync(
          body,
          signature,
          webhookSecret,
          undefined,
          cryptoProvider
        )
        console.log(`✅ Stripe event received and verified: ${event.id}, type: ${event.type}`)

        if (event.type === 'checkout.session.completed') {
          const session = event.data.object as Stripe.Checkout.Session

          // --- Idempotency Check ---
          const { data: existingOrder } = await supabaseAdmin
            .from('orders')
            .select('id')
            .eq('stripe_checkout_session_id', session.id)
            .single();

          if (existingOrder) {
            console.log(`🔁 Order for session ${session.id} already exists. Skipping.`);
            return new Response(JSON.stringify({ received: true, message: 'Order already exists' }), {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 200,
            });
          }

          // 1. Extract data from the session and metadata
          const cart = JSON.parse(session.metadata!.cart)
          const shippingAddress = session.customer_details?.address
          const customerEmail = session.customer_details?.email
          const customerName = session.customer_details?.name
          const totalPrice = session.amount_total! / 100

          if (!customerEmail) {
            console.error(`CRITICAL: Checkout session ${session.id} completed without a customer email.`);
          }

          // 2. CREATE a new order in the database.
          const { data: newOrder, error: orderError } = await supabaseAdmin
            .from('orders')
            .insert({
              total_price: totalPrice,
              shipping_address: shippingAddress,
              customer_email: customerEmail,
              customer_name: customerName,
              status: 'completed',
              stripe_checkout_session_id: session.id,
            })
            .select()
            .single()

          if (orderError) {
            throw new Error(`Failed to create order for session ${session.id}: ${orderError.message}`)
          }
          console.log(`📄 Order ${newOrder.id} created successfully.`)

          const orderIdShort = newOrder.id.substring(0, 8).toUpperCase();

          // 3. Create order items, linking them to the new order ID.
          const orderItems = cart.map((item: any) => ({
            order_id: newOrder.id,
            product_id: item.productId,
            quantity: item.quantity,
            color: item.color,
          }))

          const { error: itemsError } = await supabaseAdmin
            .from('order_items')
            .insert(orderItems)

          if (itemsError) {
            console.error(`CRITICAL: Failed to create order items for order ${newOrder.id}: ${itemsError.message}`)
            throw new Error(`Failed to create order items for order ${newOrder.id}: ${itemsError.message}`)
          }
          console.log(`🛍️ ${orderItems.length} order items created for order ${newOrder.id}`)

          // --- Email Notifications ---
          if (customerEmail) {
            try {
              await resend.emails.send({
                from: "Sadie's Friends <orders@sadiesfriends.com>",
                to: [customerEmail],
                subject: `🎉 Sadie's Got Your Order! Order ID - ${orderIdShort}`,
                html: `<!DOCTYPE html>
    <html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Your Sadie's Friends Order</title>
      <!--[if mso]>
      <style>
        table {border-collapse:collapse;border-spacing:0;border:none;margin:0;}
        div, td {padding:0;}
        div {margin:0 !important;}
      </style>
      <noscript>
        <xml>
          <o:OfficeDocumentSettings>
            <o:PixelsPerInch>96</o:PixelsPerInch>
          </o:OfficeDocumentSettings>
        </xml>
      </noscript>
      <![endif]-->
    </head>
    <body style="margin:0; padding:0; word-spacing:normal; background-color:#f3f3f3; font-family: Georgia, 'Times New Roman', Times, serif; font-size:16px; color:#3a3a3a;">
      <div role="article" aria-roledescription="email" lang="en" style="background: linear-gradient(to bottom right, #ffed96, #ffcdc9, #cde5a6); background-color: #f3f3f3;">
        <!--[if mso | IE]>
        <v:rect style="width:600px;" xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false">
          <v:fill type="gradient" angle="135" color="#ffed96" color2="#cde5a6" focus="50%" />
          <v:textbox style="mso-fit-shape-to-text:true" inset="0,0,0,0">
            <table role="presentation" style="width:600px;" cellpadding="0" cellspacing="0"><tr><td style="padding:40px 30px;">
        <![endif]-->
        <table role="presentation" style="width:100%; max-width:600px; margin:0 auto;" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:40px 30px;">
              <div style="text-align:center; margin-bottom: 30px;">
                <img
                  src="https://iili.io/FvfDxQ2.png"
                  alt="Sadie's Crochet Logo"
                  width="100"
                  style="width: 100px; max-width: 100%; height: auto; border: 0; display: block; margin: 0 auto;"
                />
              </div>
              <div style="background-color:rgba(255,255,255,0.85); border-radius:16px; padding:30px; box-shadow:0 4px 15px rgba(0,0,0,0.1); text-align:center;">
                <h1 style="font-family: Georgia, 'Times New Roman', Times, serif; font-size:32px; margin-top:0; margin-bottom:16px; color:#3a3a3a;">Thank you for your order!</h1>
                <p style="font-size:18px; line-height:1.6; margin-top:0;">Hi ${session.customer_details?.name || 'there'},</p>
                <p style="font-size:18px; line-height:1.6; margin-top:0;">Sadie has received your order and is getting your new friend ready! Your order ID is:</p>
                <div style="background-color:#fff3e0; border:1px dashed #e6d587; border-radius:8px; padding:12px 20px; margin:24px auto; display:inline-block;">
                  <strong style="font-size:24px; color:#998b5a; letter-spacing:2px; font-family:'Courier New', Courier, monospace;">${orderIdShort}</strong>
                </div>
                <div style="text-align:left; margin-top:24px; padding-top:24px; border-top:1px solid rgba(0,0,0,0.1); font-size:16px; line-height:1.6;">
                  <h2 style="font-family: Georgia, 'Times New Roman', Times, serif; font-size:22px; margin-top:0; margin-bottom:16px; color:#3a3a3a;">Order Summary</h2>
                  <p><strong>Total:</strong> ${formatCurrency(totalPrice)}</p>
                  <p style="margin-bottom:0;"><strong>Shipping to:</strong><br />
                    ${session.customer_details?.name}<br />
                    ${shippingAddress?.line1}<br />
                    ${shippingAddress?.line2 ? shippingAddress.line2 + '<br />' : ''}
                    ${shippingAddress?.city}, ${shippingAddress?.state} ${shippingAddress?.postal_code}<br />
                    ${shippingAddress?.country}
                  </p>
                </div>
                <div style="margin-top:32px;">
                  <a href="${Deno.env.get('SITE_URL')}/orders" 
                     style="background-color:#ffcdc9; color:#3a3a3a; padding:14px 28px; text-decoration:none; border-radius:8px; font-weight:bold; font-family: Georgia, 'Times New Roman', Times, serif; font-size:16px; border:2px solid #3a3a3a; display:inline-block;">
                    Track Your Order
                  </a>
                </div>
              </div>
              <p style="font-family: sans-serif; font-size: 12px; color: #606060; text-align: center; margin-top: 24px;">
                If you have any questions, please reply to this email. You can also visit Sadie at <a href="${Deno.env.get('SITE_URL')}" style="color: #606060;">sadiesfriends.com</a>.
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso | IE]>
            </td></tr></table>
          </v:textbox>
        </v:rect>
        <![endif]-->
      </div>
    </body>
    </html>`,
              });
              console.log(`💌 Customer confirmation email sent successfully to ${customerEmail}`)
            } catch (emailError) {
              console.error(`Failed to send customer email. Full error:`, JSON.stringify(emailError, null, 2))
            }
          }

          try {
            const ownerEmail = Deno.env.get('OWNER_NOTIFICATION_EMAIL');
            if (ownerEmail) {
                const shippingAddressText = shippingAddress
                  ? `\n\nShipping Address:\n${session.customer_details?.name}\n${shippingAddress.line1}${shippingAddress.line2 ? `\n${shippingAddress.line2}` : ''}\n${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.postal_code}\n${shippingAddress.country}`
                  : '\n\nShipping Address: N/A';

                await resend.emails.send({
                  from: "Sadie's Friends <alerts@sadiesfriends.com>",
                  to: [ownerEmail],
                  subject: `🔥🦆 NEW ORDER! #${orderIdShort} for ${formatCurrency(totalPrice)}`,
                  text: `A new order was placed on Sadie's Friends!\n\nOrder ID: ${orderIdShort}\nCustomer: ${customerName} (${customerEmail || 'N/A'}) \nTotal: ${formatCurrency(totalPrice)}\n\nItems:\n${cart.map((i: any) => `- ${i.quantity}x ${i.name} (Color: ${i.color})`).join('\n')}${shippingAddressText}`,
                });
                console.log(`📱 Owner notification sent successfully to ${ownerEmail}`)
            }
          } catch (emailError) {
            console.error(`Failed to send owner notification email. Full error:`, JSON.stringify(emailError, null, 2))
          }
        }

        return new Response(JSON.stringify({ received: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        })

      } catch (error) {
        console.error('❌ Webhook Error:', error.message)
        return new Response(JSON.stringify({ error: error.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        })
      }
    })
