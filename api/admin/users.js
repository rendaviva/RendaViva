import { getSupabaseAdmin } from '../billing/_supabaseAdmin.js';

export default async function handler(req, res) {
  const adminEmail = String(process.env.VITE_ADMIN_EMAIL || 'consultoriodrmarcelmello@gmail.com')
    .toLowerCase()
    .trim();
  const requesterEmail = String(req.headers['x-admin-email'] || '')
    .toLowerCase()
    .trim();

  if (!requesterEmail || requesterEmail !== adminEmail) {
    return res.status(403).json({ error: 'Acesso restrito ao administrador do RendaViva.' });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return res.status(503).json({
      error: 'Configure SUPABASE_SERVICE_ROLE_KEY e VITE_SUPABASE_URL (ou SUPABASE_URL) na Vercel.'
    });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, email, full_name, plan, subscription_status, payment_provider, plan_expires_at, created_at')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ users: data || [] });
  }

  if (req.method === 'PATCH') {
    const { userId, plan } = req.body || {};
    if (!userId || !['free', 'pro'].includes(plan)) {
      return res.status(400).json({ error: 'userId e plan ("free" ou "pro") são obrigatórios.' });
    }

    const expiresAt =
      plan === 'pro' ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() : null;

    const { error } = await supabaseAdmin
      .from('profiles')
      .update({
        plan,
        subscription_status: plan === 'pro' ? 'active' : 'inactive',
        payment_provider: plan === 'pro' ? 'manual_admin' : null,
        plan_expires_at: expiresAt,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ updated: true, userId, plan });
  }

  return res.status(405).json({ error: 'Método não permitido.' });
}
