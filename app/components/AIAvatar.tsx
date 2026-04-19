'use client';

import { motion } from 'framer-motion';

type AvatarState = 'idle' | 'speaking' | 'listening' | 'processing';

interface AIAvatarProps {
  state: AvatarState;
  size?: number;
}

const stateConfig = {
  idle: { label: 'Ready', primary: '#4f46e5', secondary: '#eef2ff', ring: '#c7d2fe' },
  speaking: { label: 'Aria is speaking…', primary: '#7c3aed', secondary: '#f5f3ff', ring: '#ddd6fe' },
  listening: { label: 'Listening…', primary: '#0891b2', secondary: '#ecfeff', ring: '#a5f3fc' },
  processing: { label: 'Processing…', primary: '#6366f1', secondary: '#eef2ff', ring: '#c7d2fe' },
};

export default function AIAvatar({ state, size = 160 }: AIAvatarProps) {
  const cfg = stateConfig[state];
  const isSpeaking = state === 'speaking';
  const isListening = state === 'listening';
  const isProcessing = state === 'processing';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      {/* Orb container */}
      <div style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

        {/* Speaking ripples */}
        {isSpeaking && [0, 0.45, 0.9].map((delay, i) => (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              width: size * 1.15, height: size * 1.15,
              borderRadius: '50%',
              border: `1.5px solid ${cfg.primary}`,
              opacity: 0.5,
            }}
            animate={{ scale: [1, 1.6], opacity: [0.4, 0] }}
            transition={{ duration: 1.6, delay, repeat: Infinity, ease: 'easeOut' }}
          />
        ))}

        {/* Listening pulse */}
        {isListening && (
          <motion.div
            style={{
              position: 'absolute',
              width: size * 1.08, height: size * 1.08,
              borderRadius: '50%',
              border: `2px solid ${cfg.primary}`,
            }}
            animate={{ scale: [1, 1.07, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        {/* Processing spin */}
        {isProcessing && (
          <motion.div
            style={{
              position: 'absolute',
              width: size * 1.1, height: size * 1.1,
              borderRadius: '50%',
              border: `2.5px solid ${cfg.ring}`,
              borderTopColor: cfg.primary,
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Core orb — light themed */}
        <motion.div
          style={{
            width: size, height: size,
            borderRadius: '50%',
            background: `radial-gradient(circle at 38% 32%, white 0%, ${cfg.secondary} 35%, ${cfg.ring} 65%, ${cfg.primary}60 100%)`,
            border: `2px solid ${cfg.ring}`,
            boxShadow: `0 4px 24px ${cfg.primary}20, 0 1px 4px ${cfg.primary}15`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative', overflow: 'hidden',
          }}
          animate={{
            boxShadow: isSpeaking
              ? [`0 4px 24px ${cfg.primary}30, 0 8px 40px ${cfg.primary}20`, `0 4px 36px ${cfg.primary}50, 0 8px 60px ${cfg.primary}30`, `0 4px 24px ${cfg.primary}30, 0 8px 40px ${cfg.primary}20`]
              : [`0 4px 20px ${cfg.primary}18`, `0 4px 28px ${cfg.primary}28`, `0 4px 20px ${cfg.primary}18`],
          }}
          transition={{ duration: isSpeaking ? 0.7 : 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Inner highlight reflection */}
          <div style={{
            position: 'absolute', top: '10%', left: '18%',
            width: '35%', height: '28%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.9), transparent)',
            borderRadius: '50%',
          }} />

          {/* Speaking wave bars */}
          {isSpeaking && (
            <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', gap: 3 }}>
              {[0, 0.1, 0.2, 0.15, 0.05, 0.2, 0.1].map((delay, i) => (
                <motion.div
                  key={i}
                  style={{ width: 3, borderRadius: 2, background: cfg.primary, originY: 0.5 }}
                  animate={{ height: [5, 16, 5] }}
                  transition={{ duration: 0.6, delay, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}
            </div>
          )}

          {/* ARIA label */}
          <span style={{
            fontWeight: 800, fontSize: size * 0.12,
            color: cfg.primary, letterSpacing: '0.15em',
            position: 'absolute',
            opacity: isSpeaking ? 0 : 1, transition: 'opacity 0.3s'
          }}>
            ARIA
          </span>
        </motion.div>
      </div>

      {/* State label */}
      <motion.div
        key={state}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', gap: 7 }}
      >
        <motion.div
          style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.primary }}
          animate={{ scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <span style={{ fontSize: 13, fontWeight: 600, color: cfg.primary }}>{cfg.label}</span>
      </motion.div>
    </div>
  );
}
