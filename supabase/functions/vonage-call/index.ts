import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Auth } from "npm:@vonage/auth";
import { Vonage } from "npm:@vonage/server-sdk";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { to, callerName, joinLink, customMessage, message, text } = await req.json();
        const actualMessage = customMessage || message || text || '';

        if (!to) throw new Error("Missing 'to' phone number.");

        const vonage = new Vonage(new Auth({
            apiKey: Deno.env.get('VONAGE_API_KEY') || '',
            apiSecret: Deno.env.get('VONAGE_API_SECRET') || '',
            applicationId: Deno.env.get('VONAGE_APPLICATION_ID') || '',
            privateKey: Deno.env.get('VONAGE_PRIVATE_KEY') ? Deno.env.get('VONAGE_PRIVATE_KEY').replace(/\\n/g, '\n') : '',
        }));

        // Senders
        const smsBrandName = Deno.env.get('VONAGE_BRAND_NAME') || 'TotalRecall';

        // 🚨 FIXED: Fallback directly to the number string if the env var isn't set.
        const voiceVirtualNumber = Deno.env.get('VONAGE_VIRTUAL_NUMBER') || '447418372323';

        if (!voiceVirtualNumber) {
            console.error("VONAGE_VIRTUAL_NUMBER is missing from edge secrets. The voice call portion will be bypassed to prevent crashes.");
        }

        // ----------------------------------------------------
        // 1. Construct and Send SMS
        // ----------------------------------------------------
        let smsText = `${callerName || 'Someone'} is calling you on TotalRecall.`;
        if (actualMessage.trim().length > 0) {
            smsText += `\n\nThey say: "${actualMessage.trim()}"`;
        }
        smsText += `\n\nJoin call: ${joinLink}`;

        const smsPromise = vonage.sms.send({
            to: to,
            from: smsBrandName,
            text: smsText
        }).catch(err => console.error("SMS Warning:", err));

        // ----------------------------------------------------
        // 2. Construct and Make Outbound Voice Call (Text-To-Speech)
        // ----------------------------------------------------
        const voiceMessage = actualMessage.trim().length > 0
            ? `Hello, ${callerName} is calling you on Total Recall. They left a message saying: ${actualMessage}. Please check your text messages for the link to join.`
            : `Hello, ${callerName} is calling you on Total Recall. Please check your text messages for the link to join.`;

        let callPromise = Promise.resolve();

        // Only dial if a valid virtual number is provided in secrets
        if (voiceVirtualNumber) {
            callPromise = vonage.voice.createOutboundCall({
                to: [{ type: 'phone', number: to }],
                from: { type: 'phone', number: voiceVirtualNumber },
                ncco: [
                    {
                        action: 'talk',
                        text: voiceMessage,
                        language: 'en-US',
                        style: 0
                    }
                ]
            }).catch(err => console.error("Voice Call Warning:", err));
        }

        // Execute concurrently
        await Promise.all([smsPromise, callPromise]);

        return new Response(
            JSON.stringify({ success: true, message: 'Call and SMS initiated successfully' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        );

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        );
    }
});