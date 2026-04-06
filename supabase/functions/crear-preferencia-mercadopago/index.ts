import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const MERCADOPAGO_ACCESS_TOKEN = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN')
    if (!MERCADOPAGO_ACCESS_TOKEN) {
      throw new Error('MERCADOPAGO_ACCESS_TOKEN no está configurado')
    }

    const { comercio_id, comercio_nombre, monto, user_id, user_email } = await req.json()

    if (!comercio_id || !monto) {
      return new Response(
        JSON.stringify({ error: 'comercio_id y monto son requeridos' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create MercadoPago preference
    const preferenceRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        items: [
          {
            title: `Membresía Mensual - ${comercio_nombre || 'Comercio'}`,
            description: 'Membresía mensual para mantener tu comercio visible en puertocisnes.cl',
            quantity: 1,
            currency_id: 'CLP',
            unit_price: monto,
          },
        ],
        back_urls: {
          success: 'https://puertocisnes.cl/membresia-resultado?status=approved',
          failure: 'https://puertocisnes.cl/membresia-resultado?status=failure',
          pending: 'https://puertocisnes.cl/membresia-resultado?status=pending',
        },
        auto_return: 'approved',
        external_reference: user_id || comercio_id,
      }),
    })

    const preferenceData = await preferenceRes.json()

    if (!preferenceRes.ok) {
      throw new Error(`MercadoPago API error [${preferenceRes.status}]: ${JSON.stringify(preferenceData)}`)
    }

    // Save membership record in DB
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    await supabase.from('membresias').insert({
      ...(comercio_id ? { comercio_id } : {}),
      estado: 'pendiente',
      monto,
      mercadopago_preference_id: preferenceData.id,
      ...(user_id ? { user_id } : {}),
      ...(user_email ? { user_email } : {}),
    })

    return new Response(
      JSON.stringify({
        init_point: preferenceData.init_point,
        preference_id: preferenceData.id,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
