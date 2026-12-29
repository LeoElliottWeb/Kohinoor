import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@^12.0.0'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS Preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // Initialize Supabase Client
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        // 🛡️ THE FIX: Force Stripe to use the native Web Fetch API to prevent Deno crashes
        const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
            apiVersion: '2022-11-15',
            httpClient: Stripe.createFetchHttpClient(), // <--- CRITICAL FOR DENO
        })

        const { userId, returnUrl } = await req.json()

        if (!userId || !returnUrl) {
            throw new Error('Missing userId or returnUrl in request body.')
        }

        // 1. Get the user's profile
        const { data: profile, error: profileError } = await supabaseClient
            .from('profiles')
            .select('stripe_account_id, email')
            .eq('id', userId)
            .single()

        if (profileError) throw new Error('User profile not found.')

        let accountId = profile.stripe_account_id

        // 2. If they don't have a Stripe account, create one
        if (!accountId) {
            const account = await stripe.accounts.create({
                type: 'express',
                email: profile.email,
                capabilities: {
                    transfers: { requested: true },
                },
            })
            accountId = account.id

            // Save the new acct_ ID to Supabase
            await supabaseClient
                .from('profiles')
                .update({ stripe_account_id: accountId })
                .eq('id', userId)
        }

        // 3. Generate the onboarding link
        const accountLink = await stripe.accountLinks.create({
            account: accountId,
            refresh_url: `${returnUrl}?reauth=true`,
            return_url: `${returnUrl}?success=true`,
            type: 'account_onboarding',
        })

        return new Response(
            JSON.stringify({ url: accountLink.url }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error: any) {
        console.error('Stripe Connect Error:', error.message)
        return new Response(
            JSON.stringify({ error: error.message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
    }
})