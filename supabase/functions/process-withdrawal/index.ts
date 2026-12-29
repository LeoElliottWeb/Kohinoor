import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
//import Stripe from "npm:stripe"; // Modern way to import Stripe in Deno edge functions
import Stripe from 'npm:stripe@^12.0.0'; 

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Initialize Stripe (Make sure STRIPE_SECRET_KEY is in your Supabase Edge Function Secrets)
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
    apiVersion: '2023-10-16', // Use your current API version
});

serve(async (req) => {
    // Handle CORS
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    console.log("🚀 process-withdrawal called");

    try {
        const { amount, userId, action } = await req.json();

        console.log("📊 Request:", { amount, userId, action });

        // Validate
        if (!amount || amount <= 0) {
            throw new Error("Invalid amount");
        }
        if (!userId) {
            throw new Error("User ID required");
        }

        // Create Supabase client
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
            {
                auth: { autoRefreshToken: false, persistSession: false },
            }
        );

        // Get user profile
        const { data: profile, error: profileError } = await supabaseClient
            .from('profiles')
            .select('balance, stripe_account_id')
            .eq('id', userId)
            .single();

        if (profileError) {
            console.error("Profile error:", profileError);
            throw new Error("Failed to fetch user profile");
        }

        console.log("👤 Profile:", profile);

        // Check balance
        if (!profile.balance || profile.balance < amount) {
            throw new Error("Insufficient balance");
        }

        // Check if Stripe Connect account exists
        if (!profile.stripe_account_id) {
            throw new Error("Please set up your Stripe account first");
        }

        // ✅ 1. Process Stripe Transfer FIRST
        // Stripe expects amounts in the smallest currency unit (e.g., cents/pence)
        const amountInSmallestUnit = Math.round(amount * 100);

        console.log(`Initiating Stripe transfer for ${amountInSmallestUnit} cents to ${profile.stripe_account_id}`);

        const transfer = await stripe.transfers.create({
            amount: amountInSmallestUnit,
            currency: 'eur', // Standardizing on EUR for your platform
            destination: profile.stripe_account_id,
            description: `Chess withdrawal for user ${userId}`,
        });

        console.log("💸 Stripe Transfer successful:", transfer.id);

        // ✅ 2. Update database ONLY AFTER successful transfer
        const newBalance = profile.balance - amount;

        const { error: updateError } = await supabaseClient
            .from('profiles')
            .update({ balance: newBalance })
            .eq('id', userId);

        if (updateError) {
            // CRITICAL EDGE CASE: If the DB update fails here, the user got the money 
            // but their site balance wasn't reduced. You should log this aggressively.
            console.error("🚨 DB UPDATE FAILED AFTER SUCCESSFUL TRANSFER:", updateError);
            throw new Error("Transfer succeeded but failed to update platform balance");
        }

        console.log("✅ Withdrawal processed completely");

        return new Response(
            JSON.stringify({
                success: true,
                newBalance: newBalance,
                transferId: transfer.id,
                message: "Withdrawal processed successfully"
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        );

    } catch (error) {
        console.error("❌ Error:", error);

        return new Response(
            JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : "An unknown error occurred"
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            }
        );
    }
});