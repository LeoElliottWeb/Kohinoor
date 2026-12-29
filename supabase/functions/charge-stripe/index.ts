import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from 'https://esm.sh/stripe@12.0.0?target=deno'

// Initialize Stripe with your Secret Key from Supabase Environment Variables
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
    apiVersion: '2022-11-15',
    httpClient: Stripe.createFetchHttpClient(),
})

// Essential CORS headers for browser requests
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // 1. Handle CORS preflight requests from the React frontend
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // 2. Parse the payload sent from handleCheckout
        const { amount, currency, description, email } = await req.json()

        // 3. Create the PaymentIntent for Stripe Connect
        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount, // e.g., 300 for £3.00
            currency: currency,
            description: description,
            receipt_email: email,

            // 👇 STRIPE CONNECT CONFIGURATION 👇
            // If you are transferring funds to a connected Express or Custom account:
            /*
            transfer_data: {
                destination: 'acct_123456789', // Replace with your Connect Account ID
            },
            */
        })

        // 4. Return the successful response back to React
        return new Response(
            JSON.stringify({
                success: true,
                paymentIntentId: paymentIntent.id,
                clientSecret: paymentIntent.client_secret
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        )
    } catch (error) {
        console.error("Stripe Error:", error)
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            }
        )
    }
})