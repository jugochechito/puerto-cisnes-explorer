import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Server-enforced fixed monthly membership price (CLP).
// Never trust client-supplied amounts.
const MEMBERSHIP_AMOUNT_CLP = 1000

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const MERCADOPAGO_ACCESS_TOKEN = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN')
    if (!MERCADOPAGO_ACCESS_TOKEN) {
      throw new Error('MERCADOPAGO_ACCESS_TOKEN no está configurado')
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    // ---- Authenticate caller ----
    const authHeader = req.headers.get('Authorization') || ''
    const token = authHeader.replace(/^Bearer\s+/i, '')
    if (!token) {
      return new Response(
        JSON.stringify({ error: 'No autenticado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })
    const { data: userData, error: userErr } = await authClient.auth.getUser(token)
    if (userErr || !userData?.user) {
      return new Response(
        JSON.stringify({ error: 'Sesión inválida' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    const authedUserId = userData.user.id
    const authedUserEmail = userData.user.email || ''

    // ---- Read non-sensitive body fields only ----
    const body = await req.json().catch(() => ({} as any))
    const { comercio_id, comercio_nombre } = body || {}
    // monto, user_id and user_email are derived server-side; client values are ignored.
    const monto = MEMBERSHIP_AMOUNT_CLP
    const membershipId = crypto.randomUUID()

    // Create MercadoPago preapproval (recurring subscription).
    // MercadoPago requires payer_email. The buyer must log in to MP with this
    // same email for the "Confirmar" button to enable.
    if (!authedUserEmail) {
      return new Response(
        JSON.stringify({ error: 'Tu cuenta no tiene email asociado. Actualiza tu perfil.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const preapprovalRes = await fetch('https://api.mercadopago.com/preapproval', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reason: `Membresía Mensual - ${comercio_nombre || 'PuertoCisnes.cl'}`,
        payer_email: authedUserEmail,
        auto_recurring: {
          frequency: 1,
          frequency_type: 'months',
          transaction_amount: monto,
          currency_id: 'CLP',
        },
        back_url: `https://puertocisnes.cl/membresia-resultado?membership_id=${membershipId}`,
        notification_url: `${supabaseUrl}/functions/v1/mercadopago-webhook?source_news=webhooks`,
        external_reference: membershipId,
        status: 'pending',
      }),
    })

    const preapprovalData = await preapprovalRes.json()

    if (!preapprovalRes.ok) {
      console.error('MercadoPago preapproval error:', JSON.stringify(preapprovalData))
      throw new Error(`MercadoPago API error [${preapprovalRes.status}]: ${JSON.stringify(preapprovalData)}`)
    }

    console.log('Preapproval created:', preapprovalData.id, 'status:', preapprovalData.status)

    // Save membership record in DB using service role (bypasses RLS for inserts).
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    await supabase.from('membresias').insert({
      id: membershipId,
      ...(comercio_id ? { comercio_id } : {}),
      estado: 'pendiente',
      monto,
      mercadopago_preapproval_id: preapprovalData.id,
      auto_recurrente: true,
      user_id: authedUserId,
      user_email: authedUserEmail,
    })

    return new Response(
      JSON.stringify({
        init_point: preapprovalData.init_point,
        preapproval_id: preapprovalData.id,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
