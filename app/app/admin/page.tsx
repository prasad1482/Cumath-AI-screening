'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, Star } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: authError } = await getSupabase().auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });
    if (authError) {
      setError('Invalid email or password. Please try again.');
      setLoading(false);
      return;
    }
    router.push('/admin/dashboard');
  };

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg-primary)', position: 'relative' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 360, background: 'linear-gradient(180deg, #eef2ff 0%, transparent 100%)', pointerEvents: 'none' }} />

      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} style={{ maxWidth: 420, width: '100%', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 36 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(79,70,229,0.3)' }}>
            <Star size={20} color="white" fill="white" />
          </div>
          <div>
            <p style={{ fontWeight: 800, fontSize: 20, color: 'var(--text-primary)' }}>Cuemath</p>
            <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: -2 }}>Admin Dashboard</p>
          </div>
        </div>

        <div className="card" style={{ padding: 40 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>Welcome back</h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28 }}>Sign in to view candidate assessments and manage passkeys</p>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input
                  id="admin-email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: 42 }}
                  placeholder="admin@cuemath.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input
                  id="admin-password"
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: 42 }}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  required
                />
              </div>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', borderRadius: 8, border: '1px solid #fecaca' }}>
                <p style={{ fontSize: 13, color: 'var(--danger)' }}>{error}</p>
              </div>
            )}

            <button id="admin-login-btn" type="submit" className="btn-primary" style={{ marginTop: 4, justifyContent: 'center' }} disabled={loading}>
              {loading ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : 'Sign in to Dashboard'}
            </button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
