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

    const body = await req.json()
    console.log('Webhook received:', JSON.stringify(body))

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Manual sync used by the return page in case MercadoPago redirects before
    // the webhook arrives, or if the webhook was not delivered.
    if (body.action === 'sync_membership') {
      const membershipId = typeof body.membership_id === 'string' ? body.membership_id : null
      if (!membershipId) {
        return new Response(JSON.stringify({ error: 'membership_id is required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      let authedUserId: string | null = null
      const authHeader = req.headers.get('Authorization') || ''
      const token = authHeader.replace(/^Bearer\s+/i, '')
      const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
      if (token && anonKey) {
        try {
          const authClient = createClient(supabaseUrl, anonKey, {
            global: { headers: { Authorization: `Bearer ${token}` } },
          })
          const { data: userData } = await authClient.auth.getUser(token)
          authedUserId = userData?.user?.id ?? null
        } catch (authError) {
          console.warn('Could not resolve user during membership sync:', authError)
        }
      }

      let membershipQuery = supabase
        .from('membresias')
        .select('id, user_id, estado, mercadopago_preapproval_id')
        .eq('id', membershipId)

      if (authedUserId) {
        membershipQuery = membershipQuery.eq('user_id', authedUserId)
      }

      const { data: membership, error: membershipError } = await membershipQuery.maybeSingle()
      if (membershipError) {
        throw new Error(`Error buscando membresía: ${membershipError.message}`)
      }

      if (!membership) {
        return new Response(JSON.stringify({ estado: 'pending' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      if (membership.estado === 'activa') {
        return new Response(JSON.stringify({ estado: 'activa' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      if (!membership.mercadopago_preapproval_id) {
        return new Response(JSON.stringify({ estado: membership.estado || 'pendiente' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const preapprovalRes = await fetch(`https://api.mercadopago.com/preapproval/${membership.mercadopago_preapproval_id}`, {
        headers: { 'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}` },
      })
      const preapproval = await preapprovalRes.json()

      if (!preapprovalRes.ok) {
        throw new Error(`MercadoPago error: ${JSON.stringify(preapproval)}`)
      }

      if (preapproval.status === 'authorized') {
        await activateMembership(supabase, {
          preapprovalId: preapproval.id,
          paymentId: null,
          transactionAmount: preapproval.auto_recurring?.transaction_amount ?? null,
        })
        return new Response(JSON.stringify({ estado: 'activa' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      return new Response(JSON.stringify({ estado: 'pendiente', mercadoPagoStatus: preapproval.status }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Handle subscription (preapproval) notifications
    if (body.type === 'subscription_preapproval' || body.type === 'subscription_authorized_payment') {
      const resourceId = body.data?.id
      if (!resourceId) {
        return new Response(JSON.stringify({ ok: true, ignored: true }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      if (body.type === 'subscription_preapproval') {
        // Subscription status changed (authorized, paused, cancelled)
        const preapprovalRes = await fetch(`https://api.mercadopago.com/preapproval/${resourceId}`, {
          headers: { 'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}` },
        })
        const preapproval = await preapprovalRes.json()

        if (!preapprovalRes.ok) {
          throw new Error(`MercadoPago error: ${JSON.stringify(preapproval)}`)
        }

        console.log('Preapproval status:', preapproval.status, 'id:', preapproval.id)

        if (preapproval.status === 'authorized') {
          await activateMembership(supabase, {
            preapprovalId: preapproval.id,
            paymentId: null,
            transactionAmount: preapproval.auto_recurring?.transaction_amount ?? null,
          })
        } else if (preapproval.status === 'paused' || preapproval.status === 'cancelled') {
          // Notify admin but keep service active
          const { data: membresia } = await supabase
            .from('membresias')
            .select('user_id, user_email')
            .eq('mercadopago_preapproval_id', preapproval.id)
            .maybeSingle()

          let perfilInfo = ''
          if (membresia?.user_id) {
            const { data: perfil } = await supabase
              .from('perfiles')
              .select('nombre, apellido, telefono, email')
              .eq('user_id', membresia.user_id)
              .maybeSingle()
            if (perfil) {
              perfilInfo = `\n👤 ${perfil.nombre} ${perfil.apellido}\n📧 ${perfil.email}\n📱 ${perfil.telefono}`
            }
          }

          const statusLabel = preapproval.status === 'paused' ? 'pausada' : 'cancelada'
          await supabase.from('notificaciones_admin').insert({
            titulo: `⚠️ Suscripción ${statusLabel}`,
            mensaje: `La suscripción del usuario ha sido ${statusLabel}. El servicio se mantiene activo.${perfilInfo}`,
            tipo: 'pago',
            referencia_id: preapproval.id,
          })
        }
      }

      if (body.type === 'subscription_authorized_payment') {
        // A recurring payment was made
        const paymentRes = await fetch(`https://api.mercadopago.com/authorized_payments/${resourceId}`, {
          headers: { 'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}` },
        })
        const authorizedPayment = await paymentRes.json()

        if (!paymentRes.ok) {
          throw new Error(`MercadoPago error: ${JSON.stringify(authorizedPayment)}`)
        }

        console.log('Authorized payment status:', authorizedPayment.status, 'preapproval:', authorizedPayment.preapproval_id)

        if (authorizedPayment.status === 'approved') {
          // Extend membership by 1 month
          const now = new Date()
          const fechaFin = new Date(now)
          fechaFin.setMonth(fechaFin.getMonth() + 1)

          const { error } = await supabase
            .from('membresias')
            .update({
              estado: 'activa',
              mercadopago_payment_id: String(authorizedPayment.id),
              fecha_inicio: now.toISOString(),
              fecha_fin: fechaFin.toISOString(),
            })
            .eq('mercadopago_preapproval_id', authorizedPayment.preapproval_id)

          if (error) {
            console.error('Error extending membresia:', error)
          } else {
            console.log('Membresia renewed for preapproval:', authorizedPayment.preapproval_id)

            // Notify admin about renewal
            const { data: membresia } = await supabase
              .from('membresias')
              .select('user_id, user_email')
              .eq('mercadopago_preapproval_id', authorizedPayment.preapproval_id)
              .maybeSingle()

            let perfilInfo = ''
            if (membresia?.user_id) {
              const { data: perfil } = await supabase
                .from('perfiles')
                .select('nombre, apellido, email')
                .eq('user_id', membresia.user_id)
                .maybeSingle()
              if (perfil) {
                perfilInfo = `\n👤 ${perfil.nombre} ${perfil.apellido}\n📧 ${perfil.email}`
              }
            }

            await supabase.from('notificaciones_admin').insert({
              titulo: '🔄 Renovación de suscripción',
              mensaje: `Se ha renovado automáticamente una membresía. Monto: $${authorizedPayment.transaction_amount || 'N/A'} CLP.${perfilInfo}`,
              tipo: 'pago',
              referencia_id: String(authorizedPayment.id),
            })
          }
        } else if (authorizedPayment.status === 'rejected') {
          // Payment failed - notify admin but keep service active
          const { data: membresia } = await supabase
            .from('membresias')
            .select('user_id')
            .eq('mercadopago_preapproval_id', authorizedPayment.preapproval_id)
            .maybeSingle()

          let perfilInfo = ''
          if (membresia?.user_id) {
            const { data: perfil } = await supabase
              .from('perfiles')
              .select('nombre, apellido, email, telefono')
              .eq('user_id', membresia.user_id)
              .maybeSingle()
            if (perfil) {
              perfilInfo = `\n👤 ${perfil.nombre} ${perfil.apellido}\n📧 ${perfil.email}\n📱 ${perfil.telefono}`
            }
          }

          await supabase.from('notificaciones_admin').insert({
            titulo: '❌ Pago recurrente rechazado',
            mensaje: `El pago automático mensual fue rechazado. El servicio se mantiene activo.${perfilInfo}`,
            tipo: 'pago',
            referencia_id: String(authorizedPayment.id),
          })
        }
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Legacy: Handle one-time payment notifications
    if (body.type === 'payment' || body.action === 'payment.created' || body.action === 'payment.updated') {
      const paymentId = body.data?.id
      if (!paymentId) {
        return new Response(JSON.stringify({ error: 'No payment ID' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const paymentRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: { 'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}` },
      })
      const payment = await paymentRes.json()

      if (!paymentRes.ok) {
        throw new Error(`MercadoPago error [${paymentRes.status}]: ${JSON.stringify(payment)}`)
      }

      console.log('Payment status:', payment.status, 'external_reference:', payment.external_reference)

      const externalRef = payment.external_reference
      const preferenceId = payment.preference_id

      if (payment.status === 'approved') {
        const now = new Date()
        const fechaFin = new Date(now)
        fechaFin.setMonth(fechaFin.getMonth() + 1)

        const { error } = await supabase
          .from('membresias')
          .update({
            estado: 'activa',
            mercadopago_payment_id: String(paymentId),
            fecha_inicio: now.toISOString(),
            fecha_fin: fechaFin.toISOString(),
          })
          .eq('mercadopago_preference_id', preferenceId)

        if (error) console.error('Error updating membresia:', error)
        else {
          await sendWelcomeAndNotify(supabase, null, externalRef, preferenceId, paymentId, payment.transaction_amount)
        }
      } else if (payment.status === 'rejected' || payment.status === 'cancelled') {
        await supabase
          .from('membresias')
          .update({ estado: 'rechazada', mercadopago_payment_id: String(paymentId) })
          .eq('mercadopago_preference_id', preferenceId)
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

async function activateMembership(
  supabase: any,
  params: { preapprovalId: string; paymentId?: string | null; transactionAmount?: number | null },
) {
  const now = new Date()
  const fechaFin = new Date(now)
  fechaFin.setMonth(fechaFin.getMonth() + 1)

  const updatePayload: Record<string, unknown> = {
    estado: 'activa',
    fecha_inicio: now.toISOString(),
    fecha_fin: fechaFin.toISOString(),
  }

  if (params.paymentId) {
    updatePayload.mercadopago_payment_id = params.paymentId
  }

  const { data: membresias, error } = await supabase
    .from('membresias')
    .update(updatePayload)
    .eq('mercadopago_preapproval_id', params.preapprovalId)
    .select('id')

  if (error) {
    console.error('Error activating membresia:', error)
    return
  }

  if (!membresias?.length) {
    console.warn('No membership found for preapproval:', params.preapprovalId)
    return
  }

  console.log('Membresia activated:', params.preapprovalId)
  await sendWelcomeAndNotify(
    supabase,
    params.preapprovalId,
    null,
    null,
    params.paymentId || null,
    params.transactionAmount || null,
  )
}

async function sendWelcomeAndNotify(
  supabase: any,
  preapprovalId: string | null,
  externalRef: string | null,
  preferenceId?: string | null,
  paymentId?: string | null,
  transactionAmount?: number | null,
) {
  // Find the membresia
  let query = supabase.from('membresias').select('user_id, user_email')
  if (preapprovalId) {
    query = query.eq('mercadopago_preapproval_id', preapprovalId)
  } else if (preferenceId) {
    query = query.eq('mercadopago_preference_id', preferenceId)
  }
  const { data: membresia } = await query.maybeSingle()

  let perfilInfo = ''
  let nombreUsuario = ''
  if (membresia?.user_id) {
    const { data: perfil } = await supabase
      .from('perfiles')
      .select('nombre, apellido, telefono, descripcion_servicio, email')
      .eq('user_id', membresia.user_id)
      .maybeSingle()

    if (perfil) {
      nombreUsuario = perfil.nombre
      perfilInfo = `\n👤 ${perfil.nombre} ${perfil.apellido}\n📧 ${perfil.email}\n📱 ${perfil.telefono}\n📝 ${perfil.descripcion_servicio}`
    }
  }

  // Admin notification
  await supabase.from('notificaciones_admin').insert({
    titulo: '💳 Nueva suscripción aprobada',
    mensaje: `Se ha aprobado un pago de membresía. Referencia: ${externalRef || 'N/A'}. Monto: $${transactionAmount || 'N/A'} CLP.${perfilInfo}`,
    tipo: 'pago',
    referencia_id: String(paymentId || preapprovalId || ''),
  })

  // Welcome email
  const recipientEmail = membresia?.user_email
  if (recipientEmail) {
    try {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'welcome-subscriber',
          recipientEmail,
          idempotencyKey: `welcome-${paymentId || preapprovalId}`,
          templateData: { nombre: nombreUsuario || undefined },
        },
      })
      console.log('Welcome email sent to:', recipientEmail)
    } catch (emailErr) {
      console.error('Failed to send welcome email:', emailErr)
    }
  }
}
