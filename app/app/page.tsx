import { Mic, Brain, ClipboardCheck, Shield, Star, ArrowRight, KeyRound } from 'lucide-react';
import CandidateForm from '@/components/CandidateForm';

const FEATURES = [
  { icon: KeyRound, title: 'Invite-only access', desc: 'Only candidates selected by our team receive an access code to begin.', color: '#4f46e5' },
  { icon: Mic, title: 'Voice-first interview', desc: 'Speak naturally with Aria — no typing, no scheduling needed.', color: '#7c3aed' },
  { icon: Brain, title: 'AI-powered analysis', desc: 'Smart follow-ups adapt to your answers, just like a real conversation.', color: '#0891b2' },
  { icon: ClipboardCheck, title: 'Fair & structured', desc: 'Every candidate is assessed consistently on the same 5 dimensions.', color: '#059669' },
];

export default function HomePage() {
  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', position: 'relative' }}>
      {/* Subtle background */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 400, background: 'linear-gradient(180deg, #eef2ff 0%, transparent 100%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1120, margin: '0 auto', padding: '0 24px' }}>
        {/* Nav */}
        <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(79,70,229,0.3)' }}>
              <Star size={18} color="white" fill="white" />
            </div>
            <div>
              <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--text-primary)' }}>Cuemath</span>
              <span style={{ marginLeft: 8, fontSize: 13, color: 'var(--text-faint)', fontWeight: 500 }}>Tutor Screener</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#ecfdf5', border: '1px solid var(--success-border)', borderRadius: 20, padding: '6px 14px' }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--success)' }} />
            <span style={{ fontSize: 13, color: 'var(--success)', fontWeight: 600 }}>AI Interview Live</span>
          </div>
        </nav>

        {/* Hero */}
        <div style={{ paddingTop: 80, paddingBottom: 80, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          {/* Left: copy */}
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--indigo-bg)', border: '1px solid #c7d2fe', borderRadius: 20, padding: '7px 16px', marginBottom: 28 }}>
              <span style={{ fontSize: 16 }}>🎓</span>
              <span style={{ fontSize: 13, color: 'var(--indigo)', fontWeight: 600 }}>Cuemath Tutor Recruitment · 2026</span>
            </div>

            <h1 style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.1, marginBottom: 20, color: 'var(--text-primary)', letterSpacing: -1.5 }}>
              Meet{' '}
              <span className="gradient-text">Aria</span>,<br />
              your AI interview<br />
              partner
            </h1>

            <p style={{ fontSize: 18, color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 40, maxWidth: 460 }}>
              Aria conducts a warm, 10-minute voice conversation to understand
              your teaching approach, patience, and communication style.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                'No scheduling — available 24/7',
                'Speak naturally — no typing required',
                'Results reviewed by Cuemath within hours',
                'One-time access code required to begin',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--indigo-bg)', border: '1.5px solid #c7d2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--indigo)' }} />
                  </div>
                  <span style={{ fontSize: 15, color: 'var(--text-secondary)' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: form */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <CandidateForm />
          </div>
        </div>

        {/* Feature cards */}
        <div style={{ paddingBottom: 80 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.12em', whiteSpace: 'nowrap' }}>
              How the interview works
            </p>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card" style={{ padding: 24, transition: 'all 0.2s' }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Icon size={20} color={color} />
                </div>
                <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, color: 'var(--text-primary)' }}>{title}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
