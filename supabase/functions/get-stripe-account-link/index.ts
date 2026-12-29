import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"
import Stripe from "https://esm.sh/stripe@11.1.0?target=deno"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // 1. HANDLE CORS FIRST
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // 2. GET REQUEST DATA
        const { userId, email } = await req.json()

        if (!userId || !email) {
            throw new Error("Missing userId or email in request body")
        }

        // 3. INITIALIZE SERVICES INSIDE THE HANDLER
        const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
        if (!stripeKey) throw new Error("Missing STRIPE_SECRET_KEY in Edge Function secrets")

        const stripe = new Stripe(stripeKey, {
            apiVersion: '2022-11-15',
            httpClient: Stripe.createFetchHttpClient(),
        })

        const supabaseUrl = Deno.env.get('SUPABASE_URL')
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
        if (!supabaseUrl || !supabaseKey) throw new Error("Missing Supabase variables in Edge Function secrets")

        const supabaseAdmin = createClient(supabaseUrl, supabaseKey)

        // 4. CHECK IF PROFILE HAS STRIPE ID
        const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('stripe_account_id')
            .eq('id', userId)
            .maybeSingle()

        if (profileError) throw profileError

        let stripeAccountId = profile?.stripe_account_id

        // 5. CREATE STRIPE ACCOUNT AND UPDATE DATABASE (Using .update() instead of .upsert())
        if (!stripeAccountId) {
            console.log("Creating new Stripe Express account for:", email)

            const account = await stripe.accounts.create({
                type: 'express',
                email: email,
            })

            stripeAccountId = account.id

            const { error: updateError } = await supabaseAdmin
                .from('profiles')
                .update({ stripe_account_id: stripeAccountId })
                .eq('id', userId)

            if (updateError) {
                console.error("Failed to update profile with Stripe ID:", updateError)
                throw updateError
            }
            console.log("Successfully saved Stripe ID to database:", stripeAccountId)
        } else {
            console.log("Existing Stripe account found:", stripeAccountId)
        }

        // 6. GENERATE ONBOARDING LINK (Production Routing)
        const APP_URL = Deno.env.get('APP_URL')

        if (!APP_URL) {
            throw new Error("Missing APP_URL environment variable. Production requires a secure HTTPS redirect.")
        }

        const accountLink = await stripe.accountLinks.create({
            account: stripeAccountId,
            refresh_url: `${APP_URL}/?stripe_setup=refresh`,
            return_url: `${APP_URL}/?stripe_setup=success`,
            type: 'account_onboarding',
        })

        console.log("Successfully generated account link.")

        // 7. RETURN LINK TO FRONTEND
        return new Response(
            JSON.stringify({ url: accountLink.url }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        console.error("Edge Function Error:", error.message)
        return new Response(
            JSON.stringify({ error: error.message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
    }
})