import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { targetEmail, challengerEmail, timeControl } = await req.json();
        const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

        if (!RESEND_API_KEY) {
            throw new Error("Server configuration error: Missing Resend API Key.");
        }

        const minutes = Math.floor(timeControl / 60);

        // Ensure the email string is safely encoded for a URL
        const encodedChallenger = encodeURIComponent(challengerEmail);

        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RESEND_API_KEY}`
            },
            body: JSON.stringify({
                from: 'ChessOnline <challenge@chessonline.eu.com>', // Assuming you verified this domain
                to: [targetEmail],
                subject: `⚔️ Chess Challenge from ${challengerEmail.split('@')[0]}`,
                html: `
                  <div style="font-family: Arial, sans-serif; padding: 30px; color: #fff; background-color: #121212; border-radius: 8px; border: 1px solid #333; max-width: 500px; margin: 0 auto;">
                    <h2 style="color: #38bdf8; margin-top: 0;">You have a new challenger!</h2>
                    <p style="font-size: 16px; line-height: 1.5; color: #ddd;">
                      <strong>${challengerEmail.split('@')[0]}</strong> has challenged you to a <strong>${minutes}-minute</strong> chess game.
                    </p>
                    <div style="text-align: center; margin-top: 30px;">
                      <!-- 🔥 UPDATE: URL Parameters added here 🔥 -->
                      <a href="https://chessonline.eu.com?challenger=${encodedChallenger}&time=${timeControl}" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 16px; display: inline-block;">Log In & Accept</a>
                    </div>
                  </div>
                `
            })
        });

        const responseData = await res.json();
        if (!res.ok) throw new Error(`Resend API Error: ${responseData.message}`);

        return new Response(JSON.stringify({ success: true, data: responseData }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });

    } catch (error: any) {
        console.error("Function Error:", error.message);
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        });
    }
});