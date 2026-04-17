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

    if (!monto) {
      return new Response(
        JSON.stringify({ error: 'monto es requerido' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Create MercadoPago preapproval (recurring subscription)
    const preapprovalRes = await fetch('https://api.mercadopago.com/preapproval', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reason: `Membresía Mensual - ${comercio_nombre || 'PuertoCisnes.cl'}`,
        auto_recurring: {
          frequency: 1,
          frequency_type: 'months',
          transaction_amount: monto,
          currency_id: 'CLP',
        },
        payer_email: user_email || '',
        back_url: 'https://puertocisnes.cl/membresia-resultado?status=approved',
        notification_url: `${supabaseUrl}/functions/v1/mercadopago-webhook`,
        external_reference: user_id || comercio_id,
        status: 'pending',
      }),
    })

    const preapprovalData = await preapprovalRes.json()

    if (!preapprovalRes.ok) {
      console.error('MercadoPago preapproval error:', JSON.stringify(preapprovalData))
      throw new Error(`MercadoPago API error [${preapprovalRes.status}]: ${JSON.stringify(preapprovalData)}`)
    }

    console.log('Preapproval created:', preapprovalData.id, 'status:', preapprovalData.status)

    // Save membership record in DB
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    await supabase.from('membresias').insert({
      ...(comercio_id ? { comercio_id } : {}),
      estado: 'pendiente',
      monto,
      mercadopago_preapproval_id: preapprovalData.id,
      auto_recurrente: true,
      ...(user_id ? { user_id } : {}),
      ...(user_email ? { user_email } : {}),
    })

    return new Response(
      JSON.stringify({
        init_point: preapprovalData.init_point,
        preapproval_id: preapprovalData.id,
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
