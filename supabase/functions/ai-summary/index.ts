import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    // Handle CORS for preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // Prevent "Unexpected end of JSON input" crashes
        const bodyText = await req.text();
        if (!bodyText) {
            throw new Error("Request body is completely empty.");
        }

        const { transcript } = JSON.parse(bodyText);

        if (!transcript || transcript.trim().length === 0) {
            throw new Error("Missing transcript data. The transcript cannot be empty.");
        }

        // Fetch API Key configured in your Supabase Edge Function secrets
        const openAiKey = Deno.env.get('OPENAI_API_KEY');
        if (!openAiKey) throw new Error("OPENAI_API_KEY secret is not set on the server.");

        // Generate today's date in dd/mm/yyyy format to provide exact context to the AI
        const today = new Date();
        const dd = String(today.getDate()).padStart(2, '0');
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const yyyy = today.getFullYear();
        const currentDate = `${dd}/${mm}/${yyyy}`;

        // Call the OpenAI chat completions endpoint to generate a summary
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${openAiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are an intelligent assistant. Provide a concise, highly readable 2-4 sentence summary of the following translated conversation transcript. Focus on key details, decisions, or core subjects. IMPORTANT: Today's date is ${currentDate}. You must format any and all dates mentioned in your summary strictly as dd/mm/yyyy.`
                    },
                    {
                        role: 'user',
                        content: `Please summarize this conversation:\n\n${transcript}`
                    }
                ],
                max_tokens: 180,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "Failed to fetch from OpenAI");
        }

        const summary = data.choices[0].message.content.trim();

        return new Response(
            // Optionally returning the formatted date alongside the summary for your frontend
            JSON.stringify({ summary, processedDate: currentDate }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        );

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        );
    }
});