import { getSupabaseAdmin } from './_supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const { userId, email, fullName, period = 'monthly' } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: 'E-mail do cliente é obrigatório para gerar o Pix.' });
  }

  const mpToken = process.env.MP_ACCESS_TOKEN;
  if (!mpToken) {
    return res.status(503).json({
      error: 'MP_ACCESS_TOKEN não configurado na Vercel. Configure suas credenciais do Mercado Pago.'
    });
  }

  const amount = period === 'yearly' ? 149.90 : 19.90;
  const description =
    period === 'yearly'
      ? 'RendaViva Pro — Assinatura Anual (12 meses)'
      : 'RendaViva Pro — Assinatura Mensal';

  const host = req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const notificationUrl = `${proto}://${host}/api/billing/mp-webhook`;

  const nameParts = String(fullName || email.split('@')[0]).trim().split(' ');
  const firstName = nameParts[0] || 'Investidor';
  const lastName = nameParts.slice(1).join(' ') || 'RendaViva';

  try {
    const mpResponse = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mpToken}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `rv-${userId || email}-${period}-${Date.now()}`
      },
      body: JSON.stringify({
        transaction_amount: amount,
        description,
        payment_method_id: 'pix',
        notification_url: notificationUrl,
        payer: {
          email: String(email).toLowerCase().trim(),
          first_name: firstName,
          last_name: lastName
        },
        metadata: {
          user_id: userId || null,
          email: String(email).toLowerCase().trim(),
          plan_period: period
        }
      })
    });

    const payment = await mpResponse.json();
    if (!mpResponse.ok) {
      return res.status(mpResponse.status).json({
        error: payment.message || 'Falha ao criar cobrança Pix no Mercado Pago.',
        details: payment
      });
    }

    const txData = payment.point_of_interaction?.transaction_data || {};

    // Registra transação pendente no Supabase
    const supabaseAdmin = getSupabaseAdmin();
    if (supabaseAdmin) {
      await supabaseAdmin.from('billing_transactions').upsert(
        {
          user_id: userId || null,
          email: String(email).toLowerCase().trim(),
          provider: 'mercadopago_pix',
          external_id: String(payment.id),
          plan_period: period,
          amount,
          status: payment.status || 'pending',
          raw_payload: payment
        },
        { onConflict: 'external_id' }
      );
    }

    return res.status(200).json({
      paymentId: String(payment.id),
      status: payment.status,
      amount,
      period,
      qrCode: txData.qr_code || '',
      qrCodeBase64: txData.qr_code_base64 || '',
      ticketUrl: txData.ticket_url || ''
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Erro interno ao gerar Pix Mercado Pago.',
      details: err.message
    });
  }
}
