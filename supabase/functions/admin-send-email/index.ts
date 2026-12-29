import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// CORS headers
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
        const { to, subject, message } = await req.json();

        // Validate required fields
        if (!to || !subject || !message) {
            throw new Error('Missing required fields: to, subject, or message.');
        }

        // Retrieve the Resend API key
        const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

        // Using a sender address verified in your Resend account
        const FROM_EMAIL = Deno.env.get('FROM_EMAIL') || 'support@chessonline.eu.com';

        if (!RESEND_API_KEY) {
            throw new Error('RESEND_API_KEY is not configured.');
        }

        // Construct the Resend payload
        const emailPayload = {
            from: `ChessOnline Admin <${FROM_EMAIL}>`,
            to: [to],
            subject: subject,
            text: message,
            html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
          <h2>Message from ChessOnline Admin</h2>
          <p>${message.replace(/\n/g, '<br />')}</p>
          <hr />
          <p style="font-size: 12px; color: #888;">&copy; ${new Date().getFullYear()} NoirSoft Creation</p>
        </div>
      `,
        };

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