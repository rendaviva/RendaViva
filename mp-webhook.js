import { getSupabaseAdmin, calculateExpirationDate } from './_supabaseAdmin.js';

export default async function handler(req, res) {
  // Permite consulta rápida de status pelo frontend (polling após gerar QR Code Pix)
  if (req.method === 'GET') {
    const paymentId = req.query?.paymentId;
    if (!paymentId) return res.status(400).json({ error: 'paymentId obrigatório' });

    const mpToken = process.env.MP_ACCESS_TOKEN;
    if (!mpToken) return res.status(503).json({ error: 'MP_ACCESS_TOKEN ausente' });

    const r = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Bearer ${mpToken}` }
    });
    const p = await r.json();
    if (p.status === 'approved') {
      await activateProFromMercadoPago(p);
    }
    return res.status(200).json({ status: p.status, paymentId: String(p.id) });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const body = req.body || {};
  const topic = body.type || body.topic || req.query?.topic;
  const paymentId = body.data?.id || req.query?.id || req.query?.['data.id'];

  if (topic !== 'payment' || !paymentId) {
    return res.status(200).json({ received: true });
  }

  const mpToken = process.env.MP_ACCESS_TOKEN;
  if (!mpToken) {
    return res.status(503).json({ error: 'MP_ACCESS_TOKEN não configurado.' });
  }

  try {
    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Bearer ${mpToken}` }
    });
    const payment = await mpRes.json();

    if (payment.status === 'approved') {
      await activateProFromMercadoPago(payment);
    }

    return res.status(200).json({ received: true, status: payment.status });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function activateProFromMercadoPago(payment) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) return;

  const email = String(payment.metadata?.email || payment.payer?.email || '').toLowerCase().trim();
  const userId = payment.metadata?.user_id || null;
  const period = payment.metadata?.plan_period || (Number(payment.transaction_amount) >= 100 ? 'yearly' : 'monthly');
  const expiresAt = calculateExpirationDate(period);

  await supabaseAdmin.from('billing_transactions').upsert(
    {
      user_id: userId,
      email,
      provider: 'mercadopago_pix',
      external_id: String(payment.id),
      plan_period: period,
      amount: Number(payment.transaction_amount) || 0,
      status: 'approved',
      raw_payload: payment
    },
    { onConflict: 'external_id' }
  );

  if (userId) {
    await supabaseAdmin
      .from('profiles')
      .update({
        plan: 'pro',
        subscription_status: 'active',
        payment_provider: 'mercadopago_pix',
        external_subscription_id: String(payment.id),
        plan_expires_at: expiresAt,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);
  } else if (email) {
    await supabaseAdmin
      .from('profiles')
      .update({
        plan: 'pro',
        subscription_status: 'active',
        payment_provider: 'mercadopago_pix',
        external_subscription_id: String(payment.id),
        plan_expires_at: expiresAt,
        updated_at: new Date().toISOString()
      })
      .eq('email', email);
  }
}
