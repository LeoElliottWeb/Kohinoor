import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"
import Stripe from 'https://esm.sh/stripe@11.1.0?target=deno'

// Initialize Stripe securely on the backend
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
    apiVersion: '2022-11-15',
})

// CORS headers to allow your React app to call this function
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight requests from the browser
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { userId, email } = await req.json()

        // Grab the country automatically from the user's connection! (Fallback to GB)
        const userCountry = req.headers.get('cf-ipcountry') || 'GB';

        // 1. Create the Stripe Connect Express account
        const account = await stripe.accounts.create({
            type: 'express',
            email: email,
            country: userCountry,
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true },
            },
        })

        // 2. Initialize Supabase Admin Client to update the database securely
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // 3. Save the new stripe_account_id to your profile table
        const { error: dbError } = await supabaseAdmin
            .from('profiles')
            .update({ stripe_account_id: account.id })
            .eq('id', userId)

        if (dbError) throw dbError

        // 4. Return success to the frontend
        return new Response(
            JSON.stringify({ success: true, stripe_account_id: account.id }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        )

    } catch (err) {
        return new Response(
            JSON.stringify({ error: err.message }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        )
    }
})