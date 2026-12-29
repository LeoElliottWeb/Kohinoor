// supabase/functions/get-location/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // Try multiple IP geolocation services from the server
        const apis = [
            'https://ip-api.com/json/',
            'https://ipinfo.io/json',
            'https://www.geoplugin.net/json.gp'
        ];

        let countryCode = null;
        let city = null;

        for (const api of apis) {
            try {
                const res = await fetch(api);
                if (res.ok) {
                    const data = await res.json();

                    // Parse different API responses
                    if (data.countryCode) {
                        countryCode = data.countryCode;
                        city = data.city;
                    } else if (data.country) {
                        countryCode = data.country;
                        city = data.city;
                    } else if (data.geoplugin_countryCode) {
                        countryCode = data.geoplugin_countryCode;
                        city = data.geoplugin_city;
                    }

                    if (countryCode) break;
                }
            } catch (e) {
                console.error(`API ${api} failed:`, e.message);
            }
        }

        return new Response(
            JSON.stringify({
                country_code: countryCode || 'GB',
                city: city || 'London'
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        );

    } catch (error) {
        return new Response(
            JSON.stringify({ country_code: 'GB', city: 'London' }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        );
    }
});