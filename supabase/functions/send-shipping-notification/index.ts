import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'https://esm.sh/resend@3.2.0';
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};
const supabaseAdmin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
const resend = new Resend(Deno.env.get('RESEND_API_KEY')!);
serve(async (req)=>{
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders
    });
  }
  try {
    const { orderId } = await req.json();
    if (!orderId) {
      throw new Error("Order ID is required.");
    }
    // 1. Fetch the order details securely from the database
    const { data: order, error: orderError } = await supabaseAdmin.from('orders').select('id, customer_name, customer_email, shipping_address, fulfillment_status, tracking_number').eq('id', orderId).single();
    if (orderError) throw orderError;
    if (!order) throw new Error(`Order with ID ${orderId} not found.`);
    // 2. Sanity check: ensure the order is actually marked as 'Shipped'
    if (order.fulfillment_status !== 'Shipped') {
      return new Response(JSON.stringify({
        message: `Order status is ${order.fulfillment_status}, not 'Shipped'. No email sent.`
      }), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        },
        status: 200
      });
    }
    const customerEmail = order.customer_email;
    if (!customerEmail) {
      throw new Error(`Order ${orderId} has no customer email.`);
    }
    const orderIdShort = order.id.substring(0, 8).toUpperCase();
    const shippingAddress = order.shipping_address as any;
    // 3. Send the email using Resend
    await resend.emails.send({
      from: "Sadie's Friends <orders@sadiesfriends.com>",
      to: [
        customerEmail
      ],
      subject: `🚚 Your Sadie's Friends order #${orderIdShort} has shipped!`,
      html: `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Sadie's Friends Order Has Shipped!</title>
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
            <h1 style="font-family: Georgia, 'Times New Roman', Times, serif; font-size:32px; margin-top:0; margin-bottom:16px; color:#3a3a3a;">Your friend is on the way!</h1>
            <p style="font-size:18px; line-height:1.6; margin-top:0;">Hi ${order.customer_name || 'there'},</p>
            <p style="font-size:18px; line-height:1.6; margin-top:0;">Great news! Your order <strong style="font-family:'Courier New', Courier, monospace; color:#998b5a;">#${orderIdShort}</strong> has been shipped and is now making its way to you.</p>
            
            <div style="text-align:left; margin-top:24px; padding-top:24px; border-top:1px solid rgba(0,0,0,0.1); font-size:16px; line-height:1.6;">
              <h2 style="font-family: Georgia, 'Times New Roman', Times, serif; font-size:22px; margin-top:0; margin-bottom:16px; color:#3a3a3a;">Shipping To:</h2>
              ${shippingAddress ? `
              <p style="margin:0;">
                ${order.customer_name}<br />
                ${shippingAddress.line1}<br />
                ${shippingAddress.line2 ? shippingAddress.line2 + '<br />' : ''}
                ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.postal_code}<br />
                ${shippingAddress.country}
              </p>
              ` : '<p>Address not available.</p>'}
            </div>

            ${order.tracking_number ? `
            <div style="text-align:left; margin-top:24px; padding-top:24px; border-top:1px solid rgba(0,0,0,0.1); font-size:16px; line-height:1.6;">
              <h2 style="font-family: Georgia, 'Times New Roman', Times, serif; font-size:22px; margin-top:0; margin-bottom:16px; color:#3a3a3a;">Track Your Order:</h2>
              <p style="margin:0;">Tracking Number: <strong style="font-family:'Courier New', Courier, monospace; color:#998b5a;">${order.tracking_number}</strong></p>
              <p style="font-size:14px; color:#606060; margin-top:8px;">Please allow some time for the tracking information to become active.</p>
            </div>
            ` : `
            <div style="margin-top:24px; padding-top:24px; border-top:1px solid rgba(0,0,0,0.1); font-size:14px; color:#606060;">
              <p>We will provide tracking information and an estimated delivery date as soon as they are available.</p>
            </div>
            `}

            <div style="margin-top:32px;">
              <a href="${Deno.env.get('SITE_URL')}/orders" 
                 style="background-color:#ffcdc9; color:#3a3a3a; padding:14px 28px; text-decoration:none; border-radius:8px; font-weight:bold; font-family: Georgia, 'Times New Roman', Times, serif; font-size:16px; border:2px solid #3a3a3a; display:inline-block;">
                View Your Order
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
</html>`
    });
    console.log(`💌 Shipping notification sent successfully for order ${orderId} to ${customerEmail}`);
    return new Response(JSON.stringify({
      success: true
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 200
    });
  } catch (error) {
    console.error(`❌ Failed to send shipping notification. Error: ${error.message}`);
    return new Response(JSON.stringify({
      error: error.message
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 500
    });
  }
});
