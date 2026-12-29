// supabase/functions/chat-with-ai/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

// 1. ✨ NEW: Define the CORS headers to allow requests from your browser
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // 2. ✨ NEW: Handle the CORS preflight request
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { txt } = await req.json();
        const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: txt }] }]
            })
        });

        const aiData = await response.json();
        const aiText = aiData.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process that request.";

        // 3. ✨ NEW: Attach CORS headers to the successful response
        return new Response(
            JSON.stringify({ reply: aiText }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (error) {
        // 4. ✨ NEW: Attach CORS headers to the error response
        return new Response(
            JSON.stringify({ error: "Failed to communicate with AI" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});