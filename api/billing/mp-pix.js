import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({ error: 'MERCADO_PAGO_ACCESS_TOKEN não configurado na Vercel.' });
  }

  const { userId, email, fullName, period } = req.body || {};
  if (!userId || !email) {
    return res.status(400).json({ error: 'Usuário ou e-mail não informado.' });
  }

  let isMentoria5m = false;
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    try {
      const sb = createClient(supabaseUrl, serviceKey);
      const { data: prof } = await sb.from('profiles').select('payment_provider').eq('id', userId).maybeSingle();
      if (prof?.payment_provider === 'mentoria_5m') {
        isMentoria5m = true;
      }
    } catch {
      // ignora erro de consulta auxiliar
    }
  }

  const isYearly = period === 'yearly';
  const amount = isYearly ? (isMentoria5m ? 74.95 : 149.90) : 19.90;
  const description = isYearly
    ? isMentoria5m
      ? 'RendaViva Pro - Plano Anual (50% OFF Mentoria)'
      : 'RendaViva Pro - Plano Anual'
    : 'RendaViva Pro - Plano Mensal';

  try {
    const mpRes = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'X-Idempotency-Key': `${userId}-${period}-${Date.now()}`
      },
      body: JSON.stringify({
        transaction_amount: amount,
        description,
        payment_method_id: 'pix',
        payer: {
          email,
          first_name: (fullName || email.split('@')[0] || 'Cliente').split(' ')[0]
        },
        metadata: {
          user_id: userId,
          period: isYearly ? 'yearly' : 'monthly',
          mentoria_50_off: isYearly && isMentoria5m
        }
      })
    });

    const mpData = await mpRes.json();
    if (!mpRes.ok) {
      return res.status(400).json({ error: mpData?.message || 'Erro ao criar Pix no Mercado Pago.' });
    }

    const txData = mpData?.point_of_interaction?.transaction_data || {};
    return res.status(200).json({
      paymentId: mpData.id,
      status: mpData.status,
      amount,
      qrCode: txData.qr_code || '',
      qrCodeBase64: txData.qr_code_base64 || ''
    });
  } catch {
    return res.status(500).json({ error: 'Falha ao comunicar com o Mercado Pago.' });
  }
}
