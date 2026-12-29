import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Vonage } from "npm:@vonage/server-sdk";

serve(async (req) => {
    // Standard CORS headers for Supabase Edge Functions
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Content-Type': 'application/json'
    };

    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { to, inviterEmail, inviterName, joinLink } = await req.json();

        if (!to) {
            throw new Error("Missing 'to' phone number payload.");
        }

        // Clean phone number (numeric characters only)
        const cleanNumber = to.replace(/[^0-9]/g, '');

        // Initialize Vonage Client using the exact structure from your working code
        const vonage = new Vonage({
            apiKey: Deno.env.get("VONAGE_API_KEY") || "",
            apiSecret: Deno.env.get("VONAGE_API_SECRET") || "",
            applicationId: Deno.env.get("VONAGE_APPLICATION_ID") || "",
            privateKey: (Deno.env.get("VONAGE_PRIVATE_KEY") || "").replace(/\\n/g, "\n"),
        });

        // Hardcoded Virtual Number from your successful vonage-call function
        const VONAGE_VIRTUAL_NUMBER = "447418372323";

        // ==========================================
        // ✉️ 1. SEND SMS INVITE
        // ==========================================
        const smsMessage = `Hi! ${inviterName || 'A user'} has invited you to join TotalRecall. Sign up here to start chatting: ${joinLink}`;

        const smsPromise = vonage.sms.send({
            to: cleanNumber,
            from: "TotalRecall", // Alphanumeric Sender ID (max 11 chars)
            text: smsMessage
        }).catch((err) => {
            console.error("SMS Error Details:", err.response?.data || err.message);
            throw err;
        });

        // ==========================================
        // 📞 2. INITIATE VOICE CALL (NCCO)
        // ==========================================
        const callPromise = vonage.voice.createOutboundCall({
            to: [{ type: 'phone', number: cleanNumber }],
            from: { type: 'phone', number: VONAGE_VIRTUAL_NUMBER },
            ncco: [
                {
                    action: "talk",
                    text: `Hello! ${inviterName || 'A user'} has invited you to join Total Recall. We have sent a link to your mobile via text message. Please click the link to sign up. Goodbye.`,
                    language: "en-GB"
                }
            ]
        }).catch((err) => {
            console.error("Voice Error Details:", err.response?.data || err.message);
            throw err;
        });

        // Wait for both APIs to execute
        await Promise.all([smsPromise, callPromise]);

        return new Response(JSON.stringify({ success: true, message: "Invite call and SMS dispatched." }), {
            headers: corsHeaders,
            status: 200,
        });

    } catch (error) {
        // Extract detailed error logs if Vonage rejects the request (e.g. status 400)
        const detailedError = error.response?.data || error.message || error;
        console.error('Edge Function Error:', detailedError);

        return new Response(JSON.stringify({ error: detailedError }), {
            headers: corsHeaders,
            status: 500,
        });
    }
});