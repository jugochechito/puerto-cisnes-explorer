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

    // MercadoPago sends notifications with type and data.id
    if (body.type !== 'payment' && body.action !== 'payment.created' && body.action !== 'payment.updated') {
      return new Response(JSON.stringify({ ok: true, ignored: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const paymentId = body.data?.id
    if (!paymentId) {
      return new Response(JSON.stringify({ error: 'No payment ID' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Fetch payment details from MercadoPago
    const paymentRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { 'Authorization': `Bearer ${MERCADOPAGO_ACCESS_TOKEN}` },
    })
    const payment = await paymentRes.json()

    if (!paymentRes.ok) {
      throw new Error(`MercadoPago error [${paymentRes.status}]: ${JSON.stringify(payment)}`)
    }

    console.log('Payment status:', payment.status, 'external_reference:', payment.external_reference)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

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
        console.log('Membresia activated for ref:', externalRef)

        // Fetch membresia to get user_id and email
        const { data: membresia } = await supabase
          .from('membresias')
          .select('user_id, user_email')
          .eq('mercadopago_preference_id', preferenceId)
          .maybeSingle()

        // Fetch user profile for admin notification details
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

        // Create admin notification with profile info
        await supabase.from('notificaciones_admin').insert({
          titulo: '💳 Nueva suscripción aprobada',
          mensaje: `Se ha aprobado un pago de membresía. Referencia: ${externalRef}. Monto: $${payment.transaction_amount || 'N/A'} CLP.${perfilInfo}`,
          tipo: 'pago',
          referencia_id: String(paymentId),
        })

        // Send welcome email to subscriber
        const recipientEmail = membresia?.user_email
        if (recipientEmail) {
          try {
            await supabase.functions.invoke('send-transactional-email', {
              body: {
                templateName: 'welcome-subscriber',
                recipientEmail,
                idempotencyKey: `welcome-${paymentId}`,
                templateData: { nombre: nombreUsuario || undefined },
              },
            })
            console.log('Welcome email sent to:', recipientEmail)
          } catch (emailErr) {
            console.error('Failed to send welcome email:', emailErr)
          }
        }
      }
    } else if (payment.status === 'rejected' || payment.status === 'cancelled') {
      await supabase
        .from('membresias')
        .update({ estado: 'rechazada', mercadopago_payment_id: String(paymentId) })
        .eq('mercadopago_preference_id', preferenceId)
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
