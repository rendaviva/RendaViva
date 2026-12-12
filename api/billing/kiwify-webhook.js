import { getSupabaseAdmin, calculateExpirationDate } from './_supabaseAdmin.js';

function getOrder(payload) {
  // A Kiwify envia o evento real dentro de `order`. Mantemos fallback
  // para payloads antigos/de teste que possam vir diretamente na raiz.
  return payload?.order && typeof payload.order === 'object'
    ? payload.order
    : payload || {};
}

function getPlanPeriod(order) {
  const frequency = String(order?.Subscription?.plan?.frequency || '').toLowerCase();
  const planName = String(
    order?.Subscription?.plan?.name || order?.Product?.product_name || ''
  ).toLowerCase();

  if (
    ['annually', 'annual', 'yearly', 'year'].includes(frequency) ||
    planName.includes('anual') ||
    planName.includes('annual') ||
    planName.includes('year')
  ) {
    return 'yearly';
  }

  if (
    ['monthly', 'month'].includes(frequency) ||
    planName.includes('mensal') ||
    planName.includes('monthly')
  ) {
    return 'monthly';
  }

  return null;
}

function getAmount(order, period) {
  // Na Kiwify, Commissions.charge_amount vem em centavos.
  const cents = Number(order?.Commissions?.charge_amount);
  if (Number.isFinite(cents) && cents > 0) return cents / 100;

  const amount = Number(order?.amount);
  if (Number.isFinite(amount) && amount > 0) return amount;

  return period === 'yearly' ? 149.9 : 19.9;
}

function addPeriodFrom(baseDate, period) {
  const date = new Date(baseDate);
  if (Number.isNaN(date.getTime())) return calculateExpirationDate(period);
  if (period === 'yearly') date.setFullYear(date.getFullYear() + 1);
  else date.setMonth(date.getMonth() + 1);
  return date.toISOString();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const configuredToken = String(process.env.KIWIFY_WEBHOOK_TOKEN || '').trim();
  const receivedToken = String(
    req.query?.token || req.headers['x-kiwify-token'] || req.body?.token || ''
  ).trim();

  // Falha fechada: não aceita chamadas se o segredo não estiver configurado.
  if (!configuredToken || !receivedToken || receivedToken !== configuredToken) {
    return res.status(401).json({ error: 'Token de webhook Kiwify inválido.' });
  }

  const payload = req.body || {};
  const order = getOrder(payload);
  const eventType = String(order.webhook_event_type || payload.webhook_event_type || '').toLowerCase();
  const orderStatus = String(order.order_status || payload.order_status || '').toLowerCase();
  const customerEmail = String(
    order.Customer?.email || order.customer?.email || payload.Customer?.email || payload.customer?.email || ''
  ).toLowerCase().trim();
  const orderId = String(order.order_id || payload.order_id || '').trim();
  const subscriptionId = String(
    order.subscription_id || order.Subscription?.id || payload.subscription_id || payload.Subscription?.id || ''
  ).trim();
  const period = getPlanPeriod(order);

  if (!customerEmail) {
    return res.status(400).json({ error: 'E-mail do comprador não encontrado no payload Kiwify.' });
  }

  const isApproved =
    ['paid', 'approved'].includes(orderStatus) ||
    ['order_approved', 'subscription_renewed'].includes(eventType);
  const isRefunded =
    ['refunded', 'refund'].includes(orderStatus) ||
    ['order_refunded', 'refund'].includes(eventType);
  const isChargeback =
    ['chargedback', 'chargeback'].includes(orderStatus) ||
    ['order_chargedback', 'chargeback'].includes(eventType);
  const isCanceled =
    ['canceled', 'cancelled'].includes(orderStatus) ||
    ['subscription_canceled', 'subscription_cancelled'].includes(eventType);

  if (!isApproved && !isRefunded && !isChargeback && !isCanceled) {
    return res.status(200).json({ received: true, action: 'ignored', event: eventType || orderStatus || 'unknown' });
  }

  if (isApproved && (!orderId || !period)) {
    return res.status(400).json({
      error: 'Pedido aprovado sem order_id ou sem identificação válida do plano mensal/anual.'
    });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return res.status(503).json({ error: 'Supabase não configurado no servidor.' });
  }

  try {
    const { data: existingProfile, error: profileLookupError } = await supabaseAdmin
      .from('profiles')
      .select('id, plan_expires_at, external_subscription_id')
      .ilike('email', customerEmail)
      .maybeSingle();

    if (profileLookupError) throw profileLookupError;

    if (isApproved) {
      const { data: existingTransaction, error: transactionLookupError } = await supabaseAdmin
        .from('billing_transactions')
        .select('id, status')
        .eq('external_id', orderId)
        .maybeSingle();

      if (transactionLookupError) throw transactionLookupError;

      const alreadyApproved = existingTransaction?.status === 'approved';
      const amount = getAmount(order, period);

      const { error: transactionError } = await supabaseAdmin
        .from('billing_transactions')
        .upsert(
          {
            user_id: existingProfile?.id || null,
            email: customerEmail,
            provider: 'kiwify',
            external_id: orderId,
            plan_period: period,
            amount,
            status: 'approved',
            raw_payload: payload
          },
          { onConflict: 'external_id' }
        );

      if (transactionError) throw transactionError;

      if (!existingProfile?.id) {
        return res.status(200).json({
          received: true,
          action: 'payment_recorded_user_not_found',
          message: 'Pagamento registrado, mas não existe perfil com esse e-mail.'
        });
      }

      // Entregas repetidas do mesmo pedido não prorrogam o prazo novamente.
      if (!alreadyApproved) {
        const currentExpiry = existingProfile.plan_expires_at
          ? new Date(existingProfile.plan_expires_at)
          : null;
        const now = new Date();
        const baseDate = currentExpiry && !Number.isNaN(currentExpiry.getTime()) && currentExpiry > now
          ? currentExpiry
          : now;
        const expiresAt = addPeriodFrom(baseDate, period);

        const { error: updateProfileError } = await supabaseAdmin
          .from('profiles')
          .update({
            plan: 'pro',
            subscription_status: 'active',
            payment_provider: 'kiwify',
            external_subscription_id: subscriptionId || existingProfile.external_subscription_id || orderId,
            plan_expires_at: expiresAt,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id);

        if (updateProfileError) throw updateProfileError;
      }

      return res.status(200).json({
        received: true,
        action: alreadyApproved ? 'duplicate_approval_ignored' : 'upgraded_to_pro',
        period
      });
    }

    // Grava estornos/chargebacks/cancelamentos para auditoria.
    const externalId = orderId || subscriptionId;
    if (!externalId) {
      return res.status(400).json({ error: 'Identificador do pedido/assinatura ausente.' });
    }

    const status = isRefunded ? 'refunded' : isChargeback ? 'chargedback' : 'canceled';
    const { error: transactionError } = await supabaseAdmin
      .from('billing_transactions')
      .upsert(
        {
          user_id: existingProfile?.id || null,
          email: customerEmail,
          provider: 'kiwify',
          external_id: externalId,
          plan_period: getPlanPeriod(order) || 'monthly',
          amount: getAmount(order, getPlanPeriod(order) || 'monthly'),
          status,
          raw_payload: payload
        },
        { onConflict: 'external_id' }
      );

    if (transactionError) throw transactionError;

    if (existingProfile?.id && (isRefunded || isChargeback)) {
      const belongsToSubscription = !subscriptionId ||
        !existingProfile.external_subscription_id ||
        existingProfile.external_subscription_id === subscriptionId;

      if (belongsToSubscription) {
        const { error: updateProfileError } = await supabaseAdmin
          .from('profiles')
          .update({
            plan: 'free',
            subscription_status: status,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id);

        if (updateProfileError) throw updateProfileError;
      }
    } else if (existingProfile?.id && isCanceled) {
      // Cancelar a renovação não remove o acesso já pago antes do vencimento.
      const { error: updateProfileError } = await supabaseAdmin
        .from('profiles')
        .update({
          subscription_status: 'canceled',
          updated_at: new Date().toISOString()
        })
        .eq('id', existingProfile.id);

      if (updateProfileError) throw updateProfileError;
    }

    return res.status(200).json({ received: true, action: status });
  } catch (err) {
    console.error('[kiwify-webhook] Erro:', err);
    return res.status(500).json({ error: 'Falha ao processar webhook Kiwify.' });
  }
}
