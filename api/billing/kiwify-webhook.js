import { createHmac, timingSafeEqual } from 'node:crypto';
import { getSupabaseAdmin, calculateExpirationDate } from './_supabaseAdmin.js';

// A Kiwify assina o corpo HTTP original com HMAC-SHA1 e envia o hash
// hexadecimal no parâmetro ?signature=. O token configurado na Kiwify
// permanece somente no servidor, em KIWIFY_WEBHOOK_TOKEN.
export const config = {
  api: {
    bodyParser: false
  }
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function getSignature(req) {
  if (typeof req.query?.signature === 'string') return req.query.signature.trim();

  // Fallback para ambientes em que req.query não foi populado.
  try {
    const requestUrl = new URL(req.url || '/', 'http://localhost');
    return String(requestUrl.searchParams.get('signature') || '').trim();
  } catch {
    return '';
  }
}

function signatureMatches(data, signature, token) {
  const expected = createHmac('sha1', token).update(data).digest();
  const received = Buffer.from(signature, 'hex');
  return received.length === expected.length && timingSafeEqual(received, expected);
}

function parseAndVerifyPayload(rawBody, signature, tokens) {
  if (!signature || !/^[a-f0-9]{40}$/i.test(signature)) return null;

  let payload;
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return null;
  }

  // Testa os dois segredos (mensal/anual), pois a Kiwify gera um token
  // independente para cada webhook. A assinatura é HMAC-SHA1 hexadecimal.
  // Valida os bytes originais e, por compatibilidade, o JSON serializado.
  const serializedBody = Buffer.from(JSON.stringify(payload), 'utf8');
  const valid = tokens.some((token) =>
    signatureMatches(rawBody, signature, token) ||
    signatureMatches(serializedBody, signature, token)
  );

  return valid ? payload : null;
}

function getOrder(payload) {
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
  ) return 'yearly';

  if (
    ['monthly', 'month'].includes(frequency) ||
    planName.includes('mensal') ||
    planName.includes('monthly')
  ) return 'monthly';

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

  const configuredTokens = [
    process.env.KIWIFY_WEBHOOK_TOKEN_MONTHLY,
    process.env.KIWIFY_WEBHOOK_TOKEN_YEARLY,
    // Compatibilidade temporária com a variável antiga, caso ainda exista.
    process.env.KIWIFY_WEBHOOK_TOKEN
  ].map((value) => String(value || '').trim()).filter(Boolean);

  const uniqueTokens = [...new Set(configuredTokens)];
  if (uniqueTokens.length === 0) {
    console.error('[kiwify-webhook] Nenhum token Kiwify configurado.');
    return res.status(500).json({ error: 'Tokens do webhook Kiwify não configurados no servidor.' });
  }

  let rawBody;
  try {
    rawBody = await readRawBody(req);
  } catch (err) {
    console.error('[kiwify-webhook] Falha ao ler corpo da requisição:', err);
    return res.status(400).json({ error: 'Não foi possível ler o corpo do webhook.' });
  }

  const signature = getSignature(req);
  const payload = parseAndVerifyPayload(rawBody, signature, uniqueTokens);
  if (payload === null) {
    console.warn('[kiwify-webhook] Assinatura inválida/ausente ou JSON inválido.');
    return res.status(401).json({ error: 'Assinatura do webhook Kiwify inválida ou JSON inválido.' });
  }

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

      // Reenvios do mesmo pedido não prorrogam a assinatura novamente.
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

    // Registra estornos, chargebacks e cancelamentos para auditoria.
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
      // Cancelar renovação não remove o período que já foi pago.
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
    console.error('[kiwify-webhook] Erro ao processar evento:', err?.message || err);
    return res.status(500).json({ error: 'Falha ao processar webhook Kiwify.' });
  }
}
