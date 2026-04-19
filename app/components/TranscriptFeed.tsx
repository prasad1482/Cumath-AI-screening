'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Turn {
  speaker: 'ai' | 'candidate';
  content: string;
}

interface TranscriptFeedProps {
  turns: Turn[];
  isProcessing?: boolean;
}

export default function TranscriptFeed({ turns, isProcessing }: TranscriptFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, isProcessing]);

  return (
    <div
      className="flex flex-col gap-4 overflow-y-auto"
      style={{ height: '100%', maxHeight: '100%', paddingRight: 4 }}
    >
      <AnimatePresence initial={false}>
        {turns.map((turn, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ display: 'flex', justifyContent: turn.speaker === 'candidate' ? 'flex-end' : 'flex-start' }}
          >
            <div style={{ maxWidth: '80%' }}>
              {/* Speaker label */}
              <p style={{
                fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
                textTransform: 'uppercase', marginBottom: 5,
                color: turn.speaker === 'ai' ? 'var(--indigo)' : 'var(--text-faint)',
                textAlign: turn.speaker === 'candidate' ? 'right' : 'left',
              }}>
                {turn.speaker === 'ai' ? '✦ Aria' : 'You'}
              </p>
              {/* Bubble */}
              <div
                className={turn.speaker === 'ai' ? 'bubble-ai' : 'bubble-candidate'}
                style={{ padding: '12px 16px' }}
              >
                <p style={{ fontSize: 14.5, lineHeight: 1.65, color: turn.content === '[Skipped this question]' ? 'var(--text-faint)' : 'var(--text-primary)', fontStyle: turn.content === '[Skipped this question]' ? 'italic' : 'normal' }}>
                  {turn.content === '[Skipped this question]' ? 'Skipped this question' : turn.content}
                </p>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Typing indicator */}
        {isProcessing && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', justifyContent: 'flex-start' }}
          >
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--indigo)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>✦ Aria</p>
              <div className="bubble-ai" style={{ padding: '12px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  {[0, 0.2, 0.4].map((delay, i) => (
                    <motion.div
                      key={i}
                      style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--indigo-bright)' }}
                      animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, delay, repeat: Infinity }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  );
}
