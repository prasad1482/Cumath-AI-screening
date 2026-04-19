'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Star, Clock, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

const STEPS = [
  { label: 'Interview transcript saved', done: true },
  { label: 'AI assessment being generated…', done: false },
  { label: 'Results reviewed by Cuemath team', done: false },
];

export default function CompletePage() {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
      {/* Soft green background tint */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 400, background: 'linear-gradient(180deg, #ecfdf5 0%, transparent 100%)', pointerEvents: 'none' }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="card"
        style={{ maxWidth: 520, width: '100%', padding: 52, textAlign: 'center', zIndex: 1 }}
      >
        {/* Success ring */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 220 }}
          style={{ width: 88, height: 88, borderRadius: '50%', background: 'var(--success-bg)', border: '2px solid var(--success-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 28px' }}
        >
          <CheckCircle2 size={44} color="var(--success)" />
        </motion.div>

        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, color: 'var(--text-primary)' }}>Interview Complete!</h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 36, maxWidth: 380, margin: '0 auto 36px' }}>
          Thank you for speaking with Aria. Your responses have been recorded and the Cuemath team will be in touch within 24 hours.
        </p>

        {/* Processing status card */}
        <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, background: 'var(--indigo-bg)', borderRadius: 12, border: '1px solid #c7d2fe', marginBottom: 28 }}>
          <Loader2 size={20} color="var(--indigo)" className="animate-spin" style={{ flexShrink: 0 }} />
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--indigo)' }}>Generating your assessment{dots}</p>
            <p style={{ fontSize: 13, color: 'var(--text-faint)', marginTop: 2 }}>Aria is analyzing your responses — usually takes ~1 minute</p>
          </div>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 32 }}>
          {STEPS.map(({ label, done }, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                background: done ? 'var(--success-bg)' : 'var(--bg-secondary)',
                border: `1.5px solid ${done ? 'var(--success-border)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700,
                color: done ? 'var(--success)' : 'var(--text-faint)',
              }}>
                {done ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 14, color: done ? 'var(--text-secondary)' : 'var(--text-faint)' }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Tips */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 32 }}>
          {[
            { icon: MessageSquare, text: 'Keep an eye on your email inbox' },
            { icon: Clock, text: 'Results shared within 24 hours' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} style={{ padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon size={16} color="var(--text-faint)" />
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>{text}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Star size={13} color="white" fill="white" />
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>
            Powered by <strong style={{ color: 'var(--indigo)', fontWeight: 600 }}>Aria</strong> — Cuemath AI Tutor Screener
          </p>
        </div>
      </motion.div>
    </main>
  );
}
