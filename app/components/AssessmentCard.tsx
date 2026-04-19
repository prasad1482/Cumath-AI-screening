'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

interface Assessment {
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
}

interface AssessmentCardProps {
  assessment: Assessment;
  candidateName: string;
  email: string;
  date: string;
  expanded?: boolean;
}

const DIMENSIONS = [
  { key: 'communication_clarity', label: 'Communication Clarity' },
  { key: 'patience_empathy', label: 'Patience & Empathy' },
  { key: 'ability_to_simplify', label: 'Ability to Simplify' },
  { key: 'warmth_encouragement', label: 'Warmth & Encouragement' },
  { key: 'english_fluency', label: 'English Fluency' },
] as const;

const REC_CONFIG: Record<string, { bg: string; color: string; border: string; label: string }> = {
  'Strong Yes': { bg: 'var(--success-bg)', color: 'var(--success)', border: 'var(--success-border)', label: '✓ Strong Yes' },
  'Yes':        { bg: 'var(--indigo-bg)', color: 'var(--indigo)', border: '#c7d2fe', label: '✓ Yes' },
  'Maybe':      { bg: '#fff7ed', color: 'var(--maybe)', border: '#fed7aa', label: '~ Maybe' },
  'No':         { bg: 'var(--danger-bg)', color: 'var(--danger)', border: '#fecaca', label: '✕ No' },
};

function ScoreBar({ score }: { score: number }) {
  const pct = (score / 5) * 100;
  const color = score >= 4 ? 'var(--success)' : score >= 3 ? 'var(--indigo)' : score >= 2 ? 'var(--warning)' : 'var(--danger)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div className="score-bar" style={{ flex: 1 }}>
        <motion.div
          style={{ height: '100%', borderRadius: 3, background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <span style={{ fontSize: 13, fontWeight: 700, color, width: 28, textAlign: 'right' }}>
        {score}/5
      </span>
    </div>
  );
}

export default function AssessmentCard({ assessment, candidateName, email, date, expanded: defaultExpanded = false }: AssessmentCardProps) {
  const [open, setOpen] = useState(defaultExpanded);
  const rec = REC_CONFIG[assessment.recommendation] || REC_CONFIG['No'];
  const initials = candidateName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="card" style={{ overflow: 'hidden', transition: 'box-shadow 0.2s' }}>
      {/* Header */}
      <button
        onClick={() => setOpen((p) => !p)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '16px 22px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
      >
        {/* Avatar with score */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--indigo-bg), #c7d2fe)', border: '2px solid #c7d2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--indigo)' }}>{initials}</span>
          </div>
          <div style={{ position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderRadius: '50%', background: rec.bg, border: `1.5px solid ${rec.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 9, fontWeight: 800, color: rec.color }}>{assessment.overall_score}</span>
          </div>
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{candidateName}</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 1 }}>{email}</p>
          <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 1 }}>{date}</p>
        </div>

        {/* Score gauge */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, flexShrink: 0 }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: rec.color }}>{assessment.overall_score}</span>
          <span style={{ fontSize: 10, color: 'var(--text-faint)', fontWeight: 600 }}>/ 5.0</span>
        </div>

        {/* Recommendation badge */}
        <span style={{
          padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, flexShrink: 0,
          background: rec.bg, color: rec.color, border: `1px solid ${rec.border}`,
        }}>
          {rec.label}
        </span>

        {/* Chevron */}
        <div style={{ color: 'var(--text-faint)', flexShrink: 0 }}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* Expandable details */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ borderTop: '1px solid var(--border)', padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Left: dimension scores */}
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Score Breakdown</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {DIMENSIONS.map(({ key, label }) => (
                    <div key={key}>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 5 }}>{label}</p>
                      <ScoreBar score={assessment[key]} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Summary, Strengths, Concerns */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Summary */}
                <div style={{ padding: '14px 16px', background: 'var(--indigo-bg)', borderRadius: 10, border: '1px solid #c7d2fe' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
                    <Sparkles size={14} color="var(--indigo)" />
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--indigo)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Assessment Summary</p>
                  </div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--text-secondary)' }}>{assessment.summary}</p>
                </div>

                {/* Strengths */}
                <div style={{ padding: '12px 16px', background: 'var(--success-bg)', borderRadius: 10, border: '1px solid var(--success-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
                    <CheckCircle2 size={14} color="var(--success)" />
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Strengths</p>
                  </div>
                  <p style={{ fontSize: 13, lineHeight: 1.65, color: '#065f46' }}>{assessment.strengths}</p>
                </div>

                {/* Concerns */}
                <div style={{ padding: '12px 16px', background: '#fffbeb', borderRadius: 10, border: '1px solid #fde68a' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
                    <AlertCircle size={14} color="var(--warning)" />
                    <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Areas to Watch</p>
                  </div>
                  <p style={{ fontSize: 13, lineHeight: 1.65, color: '#78350f' }}>{assessment.concerns}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
