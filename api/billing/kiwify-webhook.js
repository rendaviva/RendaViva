import { getSupabaseAdmin, calculateExpirationDate } from './_supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const configuredToken = process.env.KIWIFY_WEBHOOK_TOKEN;
  const receivedToken = req.query?.token || req.headers['x-kiwify-token'] || req.body?.token;

  if (configuredToken && receivedToken !== configuredToken) {
    return res.status(401).json({ error: 'Token de webhook Kiwify inválido.' });
  }

  const payload = req.body || {};
  const orderStatus = String(payload.order_status || payload.webhook_event_type || '').toLowerCase();
  const customerEmail = String(payload.Customer?.email || payload.customer?.email || '').toLowerCase().trim();
  const orderId = String(payload.order_id || payload.subscription_id || `kiwify-${Date.now()}`);
  const planName = String(payload.Subscription?.plan?.name || payload.Product?.product_name || '').toLowerCase();
  const period = planName.includes('anual') || planName.includes('year') ? 'yearly' : 'monthly';

  if (!customerEmail) {
    return res.status(400).json({ error: 'E-mail do comprador não encontrado no payload Kiwify.' });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return res.status(503).json({ error: 'Supabase não configurado no servidor.' });
  }

  const isApproved =
    orderStatus.includes('paid') ||
    orderStatus.includes('approved') ||
    orderStatus.includes('compra_aprovada') ||
    orderStatus.includes('subscription_renewed');

  const isRevoked =
    orderStatus.includes('refunded') ||
    orderStatus.includes('chargedback') ||
    orderStatus.includes('canceled') ||
    orderStatus.includes('subscription_canceled');

  try {
    const { data: existingProfile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('email', customerEmail)
      .maybeSingle();

    await supabaseAdmin.from('billing_transactions').upsert(
      {
        user_id: existingProfile?.id || null,
        email: customerEmail,
        provider: 'kiwify',
        external_id: orderId,
        plan_period: period,
        amount: Number(payload.Commissions?.charge_amount || payload.amount || 0) / 100 || (period === 'yearly' ? 149.9 : 19.9),
        status: isApproved ? 'approved' : isRevoked ? 'refunded' : orderStatus,
        raw_payload: payload
      },
      { onConflict: 'external_id' }
    );

    if (existingProfile?.id) {
      if (isApproved) {
        await supabaseAdmin
          .from('profiles')
          .update({
            plan: 'pro',
            subscription_status: 'active',
            payment_provider: 'kiwify',
            external_subscription_id: orderId,
            plan_expires_at: calculateExpirationDate(period),
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id);
      } else if (isRevoked) {
        await supabaseAdmin
          .from('profiles')
          .update({
            plan: 'free',
            subscription_status: 'canceled',
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id);
      }
    }

    return res.status(200).json({
      received: true,
      email: customerEmail,
      action: isApproved ? 'upgraded_to_pro' : isRevoked ? 'downgraded_to_free' : 'logged'
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
