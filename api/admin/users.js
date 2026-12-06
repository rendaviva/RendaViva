import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const adminEmail = String(process.env.VITE_ADMIN_EMAIL || 'consultoriodrmarcelmello@gmail.com').toLowerCase().trim();
  const reqEmail = String(req.headers['x-admin-email'] || '').toLowerCase().trim();

  if (!reqEmail || reqEmail !== adminEmail) {
    return res.status(403).json({ error: 'Acesso restrito ao administrador.' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: 'Variáveis SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não configuradas.' });
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceKey);

  if (req.method === 'GET') {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(200).json({ users: data || [] });
  }

  if (req.method === 'PATCH') {
    const { userId, plan, days, plan_expires_at } = req.body || {};
    if (!userId || !['pro', 'free'].includes(plan)) {
      return res.status(400).json({ error: 'Parâmetros userId e plan inválidos.' });
    }

    let computedExpiry = null;
    if (plan === 'pro') {
      if (plan_expires_at) {
        computedExpiry = plan_expires_at;
      } else if (typeof days === 'number' && days > 0) {
        computedExpiry = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      }
    }

    const updatePayload = {
      plan,
      subscription_status: plan === 'pro' ? 'active' : 'inactive',
      payment_provider: plan === 'pro' ? (days === 150 ? 'mentoria_5m' : 'manual_admin') : null,
      plan_expires_at: plan === 'pro' ? computedExpiry : null,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updatePayload)
      .eq('id', userId)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(200).json({ ok: true, user: data });
  }

  return res.status(405).json({ error: 'Método não permitido.' });
}
