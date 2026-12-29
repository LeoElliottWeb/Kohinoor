import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { userEmail, name, message, to, ccUser } = await req.json();

    // Validate required fields
    if (!userEmail || !name || !message || !to) {
      throw new Error('Missing required fields: userEmail, name, message, or to.');
    }

    // Retrieve the Resend API key
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    
    // Replace with the email address you have verified in Resend (e.g., support@chessonline.eu.com)
    const FROM_EMAIL = Deno.env.get('FROM_EMAIL') || 'support@chessonline.eu.com';

    if (!RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not configured.');
    }

    // Construct the Resend payload
    const emailPayload: any = {
      from: `ChessOnline Support <${FROM_EMAIL}>`,
      to: [to],
      reply_to: userEmail,
      subject: `New Support Request from ${name}`,
      text: `Name: ${name}\nEmail: ${userEmail}\n\nMessage:\n${message}`,
      html: `
        <h2>New Support Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${userEmail}</p>
        <hr />
        <p>${message.replace(/\n/g, '<br />')}</p>
      `,
    };

    // If ccUser is true, append the user's email to the cc array
    if (ccUser) {
      emailPayload.cc = [userEmail];
    }

    // Call the Resend API
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Resend API error:", data);
      throw new Error(`Resend error: ${data.message || res.statusText}`);
    }

    return new Response(JSON.stringify({ success: true, data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error("Function error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});