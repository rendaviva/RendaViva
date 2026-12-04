import React, { useState, useEffect, useCallback } from 'react';

const DEFAULT_ADMIN_EMAIL = 'consultoriodrmarcelmello@gmail.com';

export function getAdminEmail() {
  return String(import.meta.env.VITE_ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
    .toLowerCase()
    .trim();
}

export function isAdminUser(email) {
  if (!email) return false;
  return String(email).toLowerCase().trim() === getAdminEmail();
}

export default function AdminUsersPanel({ currentUserEmail, onCurrentUserPlanChanged }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const isAdmin = isAdminUser(currentUserEmail);

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/users', {
        method: 'GET',
        headers: {
          'x-admin-email': currentUserEmail,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao carregar utilizadores.');
      }
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (err) {
      setError(err.message || 'Falha ao comunicar com /api/admin/users.');
    } finally {
      setLoading(false);
    }
  }, [currentUserEmail, isAdmin]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function handleTogglePlan(targetUser) {
    const nextPlan = targetUser.plan === 'pro' ? 'free' : 'pro';
    setUpdatingId(targetUser.id);
    setError('');

    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': currentUserEmail,
        },
        body: JSON.stringify({
          userId: targetUser.id,
          plan: nextPlan,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível alterar o plano.');
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUser.id
            ? {
                ...u,
                plan: nextPlan,
                subscription_status: nextPlan === 'pro' ? 'active' : 'inactive',
                payment_provider: 'manual_admin',
              }
            : u
        )
      );

      if (
        String(targetUser.email || '').toLowerCase().trim() ===
          String(currentUserEmail || '').toLowerCase().trim() &&
        typeof onCurrentUserPlanChanged === 'function'
      ) {
        onCurrentUserPlanChanged(nextPlan);
      }
    } catch (err) {
      setError(err.message || 'Erro ao atualizar plano do utilizador.');
    } finally {
      setUpdatingId(null);
    }
  }

  if (!isAdmin) {
    return null;
  }

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      String(u.email || '').toLowerCase().includes(q) ||
      String(u.full_name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>Painel Administrativo · Clientes</h3>
          <p style={styles.subtitle}>
            Gerencie planos Free e PRO via <code>/api/admin/users</code>
          </p>
        </div>
        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          style={styles.refreshBtn}
        >
          {loading ? 'A atualizar...' : 'Atualizar lista'}
        </button>
      </div>

      <input
        type="text"
        placeholder="Filtrar por nome ou e-mail..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={styles.searchInput}
      />

      {error && <div style={styles.errorBox}>{error}</div>}

      <div style={styles.list}>
        {filteredUsers.map((user) => {
          const isPro = user.plan === 'pro';
          const isUpdating = updatingId === user.id;

          return (
            <div key={user.id} style={styles.card}>
              <div style={styles.userInfo}>
                <div style={styles.userName}>
                  {user.full_name || 'Sem nome'}{' '}
                  <span style={isPro ? styles.badgePro : styles.badgeFree}>
                    {isPro ? 'PRO' : 'FREE'}
                  </span>
                </div>
                <div style={styles.userEmail}>{user.email}</div>
                <div style={styles.userMeta}>
                  Status: {user.subscription_status || 'inactive'}
                  {user.payment_provider ? ` · Origem: ${user.payment_provider}` : ''}
                </div>
              </div>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => handleTogglePlan(user)}
                style={isPro ? styles.btnDemote : styles.btnPromote}
              >
                {isUpdating
                  ? 'A guardar...'
                  : isPro
                  ? 'Mudar para Free'
                  : 'Tornar PRO'}
              </button>
            </div>
          );
        })}

        {!loading && filteredUsers.length === 0 && (
          <p style={styles.emptyText}>Nenhum utilizador encontrado.</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#141414',
    border: '1px solid #2b2118',
    borderRadius:
