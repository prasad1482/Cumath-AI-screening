'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import AssessmentCard from '@/components/AssessmentCard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, TrendingUp, CheckCircle2, LogOut, Search, Star, Loader2,
  KeyRound, Send, Copy, Check, X, ChevronDown, ChevronUp,
  Mail, User, Key
} from 'lucide-react';

interface InterviewRow {
  id: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  candidates: { id: string; name: string; email: string; phone: string };
  assessments: {
    communication_clarity: number;
    patience_empathy: number;
    ability_to_simplify: number;
    warmth_encouragement: number;
    english_fluency: number;
    overall_score: number;
    recommendation: 'Strong Yes' | 'Yes' | 'Maybe' | 'No';
    strengths: string;
    concerns: string;
    summary: string;
  }[];
}

interface Passkey {
  id: string;
  code: string;
  candidate_name: string;
  candidate_email: string;
  used: boolean;
  used_at: string | null;
  created_at: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [interviews, setInterviews] = useState<InterviewRow[]>([]);
  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'candidates' | 'passkeys'>('candidates');

  // Passkey generator state
  const [pkForm, setPkForm] = useState({ name: '', email: '' });
  const [pkGenerating, setPkGenerating] = useState(false);
  const [pkResult, setPkResult] = useState<{ code: string } | null>(null);
  const [pkError, setPkError] = useState('');
  const [copied, setCopied] = useState(false);
  const [pkPanelOpen, setPkPanelOpen] = useState(true);

  useEffect(() => {
    getSupabase().auth.getSession().then(({ data }) => {
      if (!data.session) router.push('/admin');
    });
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [candRes, pkRes] = await Promise.all([
        fetch('/api/admin/candidates'),
        fetch('/api/passkey/list'),
      ]);
      const candData = await candRes.json();
      const pkData = await pkRes.json();
      setInterviews(candData.interviews || []);
      setPasskeys(pkData.passkeys || []);
    } catch {}
    setLoading(false);
  };

  const handleLogout = async () => {
    await getSupabase().auth.signOut();
    router.push('/admin');
  };

  const handleGeneratePasskey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkForm.name.trim() || !pkForm.email.trim()) { setPkError('Name and email are required.'); return; }
    setPkGenerating(true);
    setPkError('');
    setPkResult(null);
    try {
      const res = await fetch('/api/passkey/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateName: pkForm.name, candidateEmail: pkForm.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate');
      setPkResult({ code: data.code });
      setPkForm({ name: '', email: '' });
      loadData(); // refresh passkey list
    } catch (err: any) {
      setPkError(err.message || 'Failed to generate passkey');
    } finally {
      setPkGenerating(false);
    }
  };

  const handleCopy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filtered = interviews.filter((i) => {
    const name = i.candidates?.name?.toLowerCase() || '';
    const email = i.candidates?.email?.toLowerCase() || '';
    const rec = i.assessments?.[0]?.recommendation || '';
    return (name.includes(search.toLowerCase()) || email.includes(search.toLowerCase())) &&
      (filter === 'All' || rec === filter);
  });

  const completed = interviews.filter((i) => i.assessments?.length > 0);
  const avgScore = completed.length
    ? (completed.reduce((s, i) => s + (i.assessments[0]?.overall_score || 0), 0) / completed.length).toFixed(1)
    : '—';
  const strongYes = completed.filter((i) => i.assessments[0]?.recommendation === 'Strong Yes').length;

  const STAT_CARDS = [
    { icon: Users, label: 'Total Candidates', value: interviews.length, color: 'var(--indigo)', bg: 'var(--indigo-bg)', border: '#c7d2fe' },
    { icon: TrendingUp, label: 'Avg Score', value: avgScore, color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
    { icon: CheckCircle2, label: 'Strong Yes', value: strongYes, color: 'var(--success)', bg: 'var(--success-bg)', border: 'var(--success-border)' },
    { icon: Key, label: 'Passkeys Sent', value: passkeys.length, color: 'var(--violet)', bg: 'var(--violet-bg)', border: '#ddd6fe' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div style={{ background: '#ffffff', borderBottom: '1px solid var(--border)', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(79,70,229,0.25)' }}>
            <Star size={16} color="white" fill="white" />
          </div>
          <div>
            <p style={{ fontWeight: 800, fontSize: 17, color: 'var(--text-primary)' }}>Cuemath</p>
            <p style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: -2 }}>Tutor Screener — Admin</p>
          </div>
        </div>
        <button
          id="logout-btn"
          onClick={handleLogout}
          style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 16px', color: 'var(--text-secondary)', fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-main)', fontWeight: 500 }}
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '36px 32px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
          {STAT_CARDS.map(({ icon: Icon, label, value, color, bg, border }) => (
            <div key={label} className="card" style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: bg, border: `1px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <p style={{ fontSize: 26, fontWeight: 800, color }}>{value}</p>
                <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 1 }}>{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Passkey Generator Panel */}
        <div className="card" style={{ marginBottom: 28, overflow: 'hidden' }}>
          <button
            onClick={() => setPkPanelOpen((p) => !p)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--indigo-bg)', border: '1px solid #c7d2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <KeyRound size={17} color="var(--indigo)" />
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>Generate Interview Passkey</p>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Issue a one-time access code and auto-send invitation email to a selected candidate</p>
              </div>
            </div>
            {pkPanelOpen ? <ChevronUp size={18} color="var(--text-faint)" /> : <ChevronDown size={18} color="var(--text-faint)" />}
          </button>

          <AnimatePresence initial={false}>
            {pkPanelOpen && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={{ duration: 0.3 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ borderTop: '1px solid var(--border)', padding: '24px' }}>
                  <form onSubmit={handleGeneratePasskey} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 14, alignItems: 'end' }}>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 7 }}>Candidate Name *</label>
                      <div style={{ position: 'relative' }}>
                        <User size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                        <input
                          id="pk-candidate-name"
                          type="text"
                          className="form-input"
                          style={{ paddingLeft: 38 }}
                          placeholder="e.g. Priya Sharma"
                          value={pkForm.name}
                          onChange={(e) => setPkForm((f) => ({ ...f, name: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 7 }}>Candidate Email *</label>
                      <div style={{ position: 'relative' }}>
                        <Mail size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                        <input
                          id="pk-candidate-email"
                          type="email"
                          className="form-input"
                          style={{ paddingLeft: 38 }}
                          placeholder="candidate@email.com"
                          value={pkForm.email}
                          onChange={(e) => setPkForm((f) => ({ ...f, email: e.target.value }))}
                        />
                      </div>
                    </div>
                    <button
                      id="generate-passkey-btn"
                      type="submit"
                      className="btn-primary"
                      disabled={pkGenerating}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {pkGenerating ? <><Loader2 size={15} className="animate-spin" /> Sending…</> : <><Send size={15} /> Generate & Send</>}
                    </button>
                  </form>

                  {pkError && (
                    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--danger-bg)', borderRadius: 8, border: '1px solid #fecaca' }}>
                      <X size={15} color="var(--danger)" />
                      <p style={{ fontSize: 13, color: 'var(--danger)' }}>{pkError}</p>
                    </div>
                  )}

                  {pkResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{ marginTop: 16, padding: '14px 18px', background: 'var(--success-bg)', borderRadius: 10, border: '1px solid var(--success-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <CheckCircle2 size={18} color="var(--success)" />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>Passkey generated & email sent!</p>
                          <p style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 800, color: '#065f46', letterSpacing: 3, marginTop: 2 }}>{pkResult.code}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopy(pkResult.code)}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: '#ffffff', border: '1px solid var(--success-border)', borderRadius: 8, fontSize: 13, fontWeight: 600, color: 'var(--success)', cursor: 'pointer', fontFamily: 'var(--font-main)' }}
                      >
                        {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-secondary)', padding: 4, borderRadius: 12, marginBottom: 24, width: 'fit-content', border: '1px solid var(--border)' }}>
          {([['candidates', 'Assessments'], ['passkeys', 'Passkeys']] as const).map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 20px', borderRadius: 9, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                border: 'none', fontFamily: 'var(--font-main)',
                background: activeTab === tab ? '#ffffff' : 'transparent',
                color: activeTab === tab ? 'var(--indigo)' : 'var(--text-faint)',
                boxShadow: activeTab === tab ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'candidates' && (
          <>
            {/* Search + Filter */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
                <Search size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input
                  id="admin-search"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Search by name or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['All', 'Strong Yes', 'Yes', 'Maybe', 'No'].map((f) => (
                  <button
                    key={f}
                    id={`filter-${f.toLowerCase().replace(' ', '-')}`}
                    onClick={() => setFilter(f)}
                    style={{
                      padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      fontFamily: 'var(--font-main)',
                      background: filter === f ? 'var(--indigo-bg)' : 'var(--bg-secondary)',
                      border: filter === f ? '1.5px solid #c7d2fe' : '1.5px solid var(--border)',
                      color: filter === f ? 'var(--indigo)' : 'var(--text-muted)',
                      transition: 'all 0.15s',
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: 80 }}>
                <Loader2 size={32} color="var(--indigo)" className="animate-spin" style={{ margin: '0 auto' }} />
                <p style={{ color: 'var(--text-faint)', marginTop: 16 }}>Loading candidates…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="card" style={{ padding: 60, textAlign: 'center' }}>
                <Users size={36} color="var(--text-faint)" style={{ margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text-faint)', fontSize: 16 }}>No candidates found.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filtered.map((interview, i) => (
                  interview.assessments?.[0] ? (
                    <motion.div
                      key={interview.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.04 }}
                    >
                      <AssessmentCard
                        assessment={interview.assessments[0]}
                        candidateName={interview.candidates?.name || 'Unknown'}
                        email={interview.candidates?.email || '—'}
                        date={new Date(interview.started_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      />
                    </motion.div>
                  ) : (
                    <div key={interview.id} className="card" style={{ padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Loader2 size={18} color="var(--text-faint)" className="animate-spin" />
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{interview.candidates?.name || 'Unknown'}</p>
                        <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>Assessment generating… · {interview.status}</p>
                      </div>
                    </div>
                  )
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'passkeys' && (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>All Passkeys ({passkeys.length})</p>
            </div>
            {passkeys.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center' }}>
                <KeyRound size={32} color="var(--text-faint)" style={{ margin: '0 auto 12px' }} />
                <p style={{ color: 'var(--text-faint)' }}>No passkeys generated yet.</p>
              </div>
            ) : (
              <div style={{ overflow: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-secondary)' }}>
                      {['Code', 'Candidate', 'Email', 'Status', 'Created'].map((h) => (
                        <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.07em', borderBottom: '1px solid var(--border)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {passkeys.map((pk, i) => (
                      <tr key={pk.id} style={{ borderBottom: i < passkeys.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <td style={{ padding: '12px 18px' }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--indigo)', fontSize: 15, letterSpacing: 1 }}>{pk.code}</span>
                        </td>
                        <td style={{ padding: '12px 18px', color: 'var(--text-primary)', fontWeight: 500 }}>{pk.candidate_name}</td>
                        <td style={{ padding: '12px 18px', color: 'var(--text-muted)' }}>{pk.candidate_email}</td>
                        <td style={{ padding: '12px 18px' }}>
                          <span style={{
                            padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                            background: pk.used ? '#fef2f2' : 'var(--success-bg)',
                            color: pk.used ? 'var(--danger)' : 'var(--success)',
                            border: `1px solid ${pk.used ? '#fecaca' : 'var(--success-border)'}`,
                          }}>
                            {pk.used ? 'Used' : 'Available'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 18px', color: 'var(--text-faint)', fontSize: 13 }}>
                          {new Date(pk.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
