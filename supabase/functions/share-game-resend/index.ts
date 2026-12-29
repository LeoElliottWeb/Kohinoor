import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { to, gameLink, sender } = await req.json()

    if (!to || !gameLink) {
      throw new Error("Missing required fields: 'to' or 'gameLink'")
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: 'ChessOnline <noreply@chessonline.eu.com>',
        to: [to],
        subject: `Watch this Chess Game from ${sender || 'a friend'}!`,
        html: `
          <div style="font-family: Arial, sans-serif; text-align: center; color: #333;">
            <h2>You've been invited to watch a chess game!</h2>
            <p>${sender || 'A player'} wants you to check out this match.</p>
            <a href="${gameLink}" style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; margin-top: 15px;">
              Replay Game
            </a>
            <p style="margin-top: 20px; font-size: 12px; color: #888;">ChessOnline.eu.com</p>
          </div>
        `
      })
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'Failed to send email via Resend')
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})