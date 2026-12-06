import { getSupabaseAdmin, calculateExpirationDate } from './_supabaseAdmin.js';

export default async function handler(req, res) {
  const mpToken = process.env.MERCADO_PAGO_ACCESS_TOKEN || process.env.MP_ACCESS_TOKEN;

  // Permite consulta rápida de status pelo frontend (polling após gerar QR Code Pix)
  if (req.method === 'GET') {
    const paymentId = req.query?.paymentId;
    if (!paymentId) return res.status(400).json({ error: 'paymentId obrigatório' });
    if (!mpToken) return res.status(503).json({ error: 'MERCADO_PAGO_ACCESS_TOKEN ausente' });

    const r = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Bearer ${mpToken}` }
    });
    const p = await r.json();
    let activationResult = null;
    if (p.status === 'approved') {
      activationResult = await activateProFromMercadoPago(p);
    }
    return res.status(200).json({
      status: p.status,
      paymentId: String(p.id),
      activation: activationResult
    });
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

  if (!mpToken) {
    return res.status(503).json({ error: 'MERCADO_PAGO_ACCESS_TOKEN não configurado.' });
  }

  try {
    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Bearer ${mpToken}` }
    });
    const payment = await mpRes.json();

    let activationResult = null;
    if (payment.status === 'approved') {
      activationResult = await activateProFromMercadoPago(payment);
    }

    return res.status(200).json({
      received: true,
      status: payment.status,
      activation: activationResult
    });
  } catch (err) {
    console.error('[mp-webhook] Erro:', err);
    return res.status(500).json({ error: err.message });
  }
}

async function activateProFromMercadoPago(payment) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    console.error('[mp-webhook] SUPABASE_SERVICE_ROLE_KEY ou SUPABASE_URL ausente na Vercel.');
    return { ok: false, reason: 'supabase_admin_not_configured' };
  }

  const email = String(payment.metadata?.email || payment.payer?.email || '').toLowerCase().trim();
  const rawUserId = payment.metadata?.user_id || null;
  const isUuid = typeof rawUserId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawUserId);
  let resolvedUserId = isUuid ? rawUserId : null;

  // Localiza o usuário pelo e-mail no Auth ou em profiles se não veio UUID válido
  if (!resolvedUserId && email) {
    const { data: existingProf } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .ilike('email', email)
      .maybeSingle();

    if (existingProf?.id) {
      resolvedUserId = existingProf.id;
    } else if (supabaseAdmin.auth?.admin?.listUsers) {
      const { data: usersPage } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
      const matchedUser = usersPage?.users?.find(
        (u) => String(u.email || '').toLowerCase().trim() === email
      );
      if (matchedUser?.id) {
        resolvedUserId = matchedUser.id;
      }
    }
  }

  // Verifica perfil atual para preservar vínculo de mentoria quando existir
  let currentProvider = null;
  if (resolvedUserId) {
    const { data: profById } = await supabaseAdmin
      .from('profiles')
      .select('payment_provider, email')
      .eq('id', resolvedUserId)
      .maybeSingle();
    currentProvider = profById?.payment_provider || null;
  } else if (email) {
    const { data: profByEmail } = await supabaseAdmin
      .from('profiles')
      .select('id, payment_provider')
      .ilike('email', email)
      .maybeSingle();
    if (profByEmail?.id) resolvedUserId = profByEmail.id;
    currentProvider = profByEmail?.payment_provider || null;
  }

  const amount = Number(payment.transaction_amount) || 0;
  const metaPeriod = payment.metadata?.period || payment.metadata?.plan_period;
  const isYearly =
    metaPeriod === 'yearly' ||
    amount >= 140 ||
    Math.abs(amount - 74.95) < 0.01;
  const period = isYearly ? 'yearly' : 'monthly';
  const expiresAt = calculateExpirationDate(period);

  const { error: txError } = await supabaseAdmin.from('billing_transactions').upsert(
    {
      user_id: resolvedUserId,
      email,
      provider: 'mercadopago_pix',
      external_id: String(payment.id),
      plan_period: period,
      amount,
      status: 'approved',
      raw_payload: payment
    },
    { onConflict: 'external_id' }
  );

  if (txError) {
    console.error('[mp-webhook] Erro ao gravar billing_transactions:', txError.message);
  }

  const nextProvider = currentProvider === 'mentoria_5m' ? 'mentoria_5m' : 'mercadopago_pix';

  const profilePayload = {
    plan: 'pro',
    subscription_status: 'active',
    payment_provider: nextProvider,
    external_subscription_id: String(payment.id),
    plan_expires_at: expiresAt,
    updated_at: new Date().toISOString()
  };

  if (resolvedUserId) {
    const { error: upsertErr } = await supabaseAdmin
      .from('profiles')
      .upsert(
        {
          id: resolvedUserId,
          ...(email ? { email } : {}),
          ...profilePayload
        },
        { onConflict: 'id' }
      );

    if (upsertErr) {
      console.error('[mp-webhook] Erro upsert profiles por id:', upsertErr.message);
      return { ok: false, error: upsertErr.message };
    }
    return { ok: true, userId: resolvedUserId, email, period, expiresAt };
  }

  if (email) {
    const { error: updEmailErr } = await supabaseAdmin
      .from('profiles')
      .update(profilePayload)
      .ilike('email', email);

    if (updEmailErr) {
      console.error('[mp-webhook] Erro update profiles por email:', updEmailErr.message);
      return { ok: false, error: updEmailErr.message };
    }
    return { ok: true, email, period, expiresAt };
  }

  return { ok: false, reason: 'no_user_id_or_email' };
}
