import crypto from 'node:crypto';
import { getSupabaseAdmin } from './_supabaseAdmin.js';

const EXPECTED_PRODUCT_ID = 'c40dbee0-f06e-11f1-9afe-f5fe99ce12c4';

function asText(value) {
  return String(value ?? '').trim();
}

function normalizeEmail(payload) {
  return asText(payload?.Customer?.email || payload?.customer?.email)
    .toLowerCase();
}

function getSubscriptionId(payload) {
  return asText(
    payload?.Subscription?.id ||
    payload?.subscription_id ||
    payload?.Subscription?.subscription_id
  );
}

function getPlanPeriod(payload) {
  const plan = payload?.Subscription?.plan || {};
  const planId = asText(plan.id);
  const frequency = asText(plan.frequency).toLowerCase();
  const planName = asText(plan.name).toLowerCase();

  // IDs opcionais permitem fixar o mapeamento sem depender do nome comercial.
  if (planId && planId === asText(process.env.KIWIFY_YEARLY_PLAN_ID)) return 'yearly';
  if (planId && planId === asText(process.env.KIWIFY_MONTHLY_PLAN_ID)) return 'monthly';

  if (/(annual|annually|year|anual|anualmente)/i.test(frequency)) return 'yearly';
  if (/(month|monthly|mensal)/i.test(frequency)) return 'monthly';
  if (/(annual|annually|year|anual)/i.test(planName)) return 'yearly';
  if (/(month|monthly|mensal)/i.test(planName)) return 'monthly';
  return null;
}

function getEventType(payload) {
  return asText(payload?.webhook_event_type || payload?.event || '').toLowerCase();
}

function getOrderStatus(payload) {
  return asText(payload?.order_status || payload?.status || '').toLowerCase();
}

function isValidToken(received, configured) {
  const a = Buffer.from(asText(received));
  const b = Buffer.from(asText(configured));
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function addPeriod(baseDate, period) {
  const date = new Date(baseDate);
  if (period === 'yearly') date.setFullYear(date.getFullYear() + 1);
  else date.setMonth(date.getMonth() + 1);
  return date;
}

function resolveExpiry(payload, period, existingExpiry, eventType) {
  const accessUntil = parseDate(payload?.Subscription?.customer_access?.access_until);
  if (accessUntil) return accessUntil;

  const now = new Date();
  const currentExpiry = parseDate(existingExpiry);

  // Em cancelamento/atraso, nunca inventa um novo período pago.
  if (eventType === 'subscription_canceled' || eventType === 'subscription_late') {
    return currentExpiry;
  }

  // Em compra/renovação, estende a partir do maior entre agora e a validade atual.
  const base = currentExpiry && currentExpiry > now ? currentExpiry : now;
  return addPeriod(base, period);
}

async function findProfile(supabaseAdmin, email, subscriptionId) {
  if (subscriptionId) {
    const bySubscription = await supabaseAdmin
      .from('profiles')
      .select('id,email,plan,payment_provider,external_subscription_id,plan_expires_at')
      .eq('external_subscription_id', subscriptionId)
      .maybeSingle();
    if (bySubscription.error) throw bySubscription.error;
    if (bySubscription.data) return bySubscription.data;
  }

  if (!email) return null;
  const byEmail = await supabaseAdmin
    .from('profiles')
    .select('id,email,plan,payment_provider,external_subscription_id,plan_expires_at')
    .ilike('email', email)
    .maybeSingle();
  if (byEmail.error) throw byEmail.error;
  return byEmail.data || null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const configuredToken = process.env.KIWIFY_WEBHOOK_TOKEN;
  if (!configuredToken) {
    return res.status(503).json({ error: 'Webhook Kiwify sem token configurado no servidor.' });
  }

  const payload = typeof req.body === 'string'
    ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })()
    : (req.body || {});
  const receivedToken = req.query?.token || req.headers['x-kiwify-token'] || payload.token;

  if (!isValidToken(receivedToken, configuredToken)) {
    return res.status(401).json({ error: 'Token de webhook Kiwify inválido.' });
  }

  const eventType = getEventType(payload);
  const orderStatus = getOrderStatus(payload);
  const subscriptionId = getSubscriptionId(payload);
  const email = normalizeEmail(payload);
  const productId = asText(payload?.Product?.product_id);
  const allowedProductId = asText(process.env.KIWIFY_PRODUCT_ID) || EXPECTED_PRODUCT_ID;

  // O endpoint é compartilhado por dois planos do mesmo produto. Não aceita
  // eventos de outros produtos cadastrados por engano no mesmo webhook.
  if (productId && productId !== allowedProductId) {
    return res.status(200).json({ received: true, action: 'ignored_other_product' });
  }

  const isApproved =
    ['paid', 'approved'].includes(orderStatus) ||
    ['order_approved', 'subscription_renewed'].includes(eventType);
  const isRefunded =
    ['refunded', 'order_refunded', 'compra_reembolsada'].includes(orderStatus) ||
    ['order_refunded', 'purchase_refunded'].includes(eventType);
  const isChargeback =
    ['chargedback', 'chargeback'].includes(orderStatus) ||
    ['chargeback', 'order_chargeback'].includes(eventType);
  const isCanceled = ['subscription_canceled', 'assinatura_cancelada'].includes(eventType);
  const isLate = ['subscription_late', 'assinatura_atrasada'].includes(eventType);

  if (!isApproved && !isRefunded && !isChargeback && !isCanceled && !isLate) {
    return res.status(200).json({ received: true, action: 'ignored_unhandled_event' });
  }

  const period = getPlanPeriod(payload);
  if (!period) {
    // Os webhooks de teste da Kiwify usam dados fictícios (por exemplo, plano
    // semanal). Não ativamos acesso quando não conseguimos identificar o plano.
    return res.status(200).json({ received: true, action: 'ignored_unknown_plan' });
  }

  if (!email && !subscriptionId) {
    return res.status(400).json({ error: 'Webhook sem e-mail do comprador ou ID da assinatura.' });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return res.status(503).json({ error: 'Supabase administrativo não configurado no servidor.' });
  }

  try {
    const profile = await findProfile(supabaseAdmin, email, subscriptionId);
    const orderId = asText(payload.order_id);
    const paymentEvent = isApproved || isRefunded || isChargeback;

    if (paymentEvent) {
      if (!orderId) {
        return res.status(400).json({ error: 'Evento financeiro sem order_id.' });
      }

      const chargeAmountCents = Number(payload?.Commissions?.charge_amount);
      const amount = Number.isFinite(chargeAmountCents) && chargeAmountCents > 0
        ? chargeAmountCents / 100
        : 0;
      const transactionStatus = isApproved ? 'approved' : isRefunded ? 'refunded' : 'chargedback';

      const { error: transactionError } = await supabaseAdmin
        .from('billing_transactions')
        .upsert({
          user_id: profile?.id || null,
          email: email || profile?.email || null,
          provider: 'kiwify',
          external_id: orderId,
          plan_period: period,
          amount,
          status: transactionStatus,
          raw_payload: payload
        }, { onConflict: 'external_id' });

      if (transactionError) throw transactionError;
    }

    if (!profile?.id) {
      // Mantém o evento registrado, mas não cria perfil de autenticação por webhook.
      return res.status(200).json({ received: true, action: 'recorded_profile_not_found' });
    }

    const nowIso = new Date().toISOString();
    const currentProvider = profile.payment_provider;
    const sameKiwifySubscription =
      currentProvider === 'kiwify' &&
      (!subscriptionId || !profile.external_subscription_id || profile.external_subscription_id === subscriptionId);

    if ((isRefunded || isChargeback) && currentProvider === 'kiwify' && sameKiwifySubscription) {
      const { error } = await supabaseAdmin
        .from('profiles')
        .update({
          plan: 'free',
          subscription_status: isChargeback ? 'chargedback' : 'refunded',
          payment_provider: 'kiwify',
          plan_expires_at: nowIso,
          updated_at: nowIso
        })
        .eq('id', profile.id);
      if (error) throw error;
      return res.status(200).json({ received: true, action: 'access_revoked', reason: isChargeback ? 'chargeback' : 'refund' });
    }

    if (isApproved) {
      const expiry = resolveExpiry(payload, period, profile.plan_expires_at, eventType);
      const { error } = await supabaseAdmin
        .from('profiles')
        .update({
          plan: 'pro',
          subscription_status: 'active',
          payment_provider: 'kiwify',
          external_subscription_id: subscriptionId || profile.external_subscription_id || null,
          plan_expires_at: expiry ? expiry.toISOString() : null,
          updated_at: nowIso
        })
        .eq('id', profile.id);
      if (error) throw error;
      return res.status(200).json({ received: true, action: 'pro_activated_or_renewed' });
    }

    if (isCanceled || isLate) {
      if (currentProvider !== 'kiwify' || !sameKiwifySubscription) {
        return res.status(200).json({ received: true, action: 'ignored_unrelated_subscription' });
      }

      const expiry = resolveExpiry(payload, period, profile.plan_expires_at, eventType);
      const stillHasPaidAccess = Boolean(expiry && expiry.getTime() > Date.now());
      const { error } = await supabaseAdmin
        .from('profiles')
        .update({
          plan: stillHasPaidAccess ? 'pro' : 'free',
          subscription_status: isCanceled ? 'canceled' : 'past_due',
          plan_expires_at: expiry ? expiry.toISOString() : profile.plan_expires_at,
          updated_at: nowIso
        })
        .eq('id', profile.id);
      if (error) throw error;
      return res.status(200).json({ received: true, action: stillHasPaidAccess ? 'access_kept_until_expiry' : 'access_expired' });
    }

    return res.status(200).json({ received: true, action: 'logged' });
  } catch (error) {
    console.error('[kiwify-webhook] Falha ao processar evento:', error?.message || error);
    return res.status(500).json({ error: 'Falha ao processar webhook Kiwify.' });
  }
}
