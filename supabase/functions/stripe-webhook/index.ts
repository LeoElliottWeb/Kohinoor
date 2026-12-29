import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import Stripe from 'https://esm.sh/stripe@11.1.0?target=deno'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
    apiVersion: '2023-10-16',
    httpClient: Stripe.createFetchHttpClient(),
})

const cryptoProvider = Stripe.createSubtleCryptoProvider()

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (request) => {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    // ---------------------------------------------------------
    // PART 1: STRIPE WEBHOOK (Triggered by Stripe after payment)
    // ---------------------------------------------------------
    const signature = request.headers.get('Stripe-Signature')
    if (signature) {
        const body = await request.text()
        const endpointSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
        let event;

        try {
            event = await stripe.webhooks.constructEventAsync(
                body,
                signature!,
                endpointSecret!,
                undefined,
                cryptoProvider
            )
        } catch (err) {
            console.error(`⚠️ Webhook signature verification failed:`, err.message)
            return new Response(`Webhook Error: ${err.message}`, { status: 400 })
        }

        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;
            const metadata = session.metadata || {};

            if (metadata.cust_id) {
                const supabase = createClient(
                    Deno.env.get('SUPABASE_URL') ?? '',
                    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
                )

                // 1. Insert subscription
                await supabase.from('subscriptions').insert([{
                    cust_id: parseInt(metadata.cust_id),
                    subscription_type_id: parseInt(metadata.subscription_type_id),
                    period: parseInt(metadata.period),
                    cost: parseFloat(metadata.cost),
                    ExpiryDate: metadata.expiryDate,
                    licensekey: metadata.licensekey
                }])

                // 2. Update customer flag
                await supabase.from('customers')
                    .update({ active_subscription: true })
                    .eq('id', parseInt(metadata.cust_id))

                console.log(`✅ Subscription created for customer ${metadata.cust_id}`);
            }
        }

        return new Response(JSON.stringify({ received: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        })
    }

    // ---------------------------------------------------------
    // PART 2: CREATE CHECKOUT SESSION (Called by your React App)
    // ---------------------------------------------------------
    try {
        const reqBody = await request.json()
        const {
            cust_id, subscription_type_id, period, cost,
            expiryDate, licensekey, customer_email, success_url, cancel_url
        } = reqBody

        const session = await stripe.checkout.sessions.create({
            mode: 'payment',
            customer_email,
            line_items: [{
                quantity: 1,
                price_data: {
                    currency: 'gbp',
                    unit_amount: Math.round(cost * 100),
                    product_data: { name: `Subscription #${subscription_type_id}` },
                },
            }],
            success_url: success_url,
            cancel_url: cancel_url,
            metadata: {
                cust_id: String(cust_id),
                subscription_type_id: String(subscription_type_id),
                period: String(period),
                cost: String(cost),
                expiryDate: expiryDate,
                licensekey: licensekey,
            },
        });

        return new Response(JSON.stringify({ url: session.url }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    }
})