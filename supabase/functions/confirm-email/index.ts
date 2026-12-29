import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

// Define CORS headers so your React app can actually call this function
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // 1. Grab the email passed from your React app
        const { email } = await req.json()

        if (!email) {
            throw new Error('Email is required')
        }

        const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
        if (!RESEND_API_KEY) {
            throw new Error('Missing RESEND_API_KEY in environment variables')
        }

        // 2. Make the request to Resend's API
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RESEND_API_KEY}`
            },
            body: JSON.stringify({
                // You MUST change this to a domain you have verified inside Resend
                from: 'TotalRecall <noreply@totalrecall.network>',
                to: email,
                subject: 'Welcome to TotalRecall! Please confirm your email.',
                html: `
          <div style="font-family: sans-serif; color: #111b21;">
            <h2>Welcome!</h2>
            <p>Thanks for joining TotalRecall. We're excited to have you.</p>
            <p>Please confirm your email address by clicking the link in the official Supabase email that was also sent, or use this as your welcome template!</p>
          </div>
        `
            })
        })

        const data = await res.json()

        // 3. Return the Resend API response back to React
        return new Response(JSON.stringify(data), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: res.ok ? 200 : 400,
        })

    } catch (error) {
        // Handle errors securely
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })
    }
})