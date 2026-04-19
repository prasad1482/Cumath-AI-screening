'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { KeyRound, User, Mail, Phone, ArrowRight, Loader2, CheckCircle2, XCircle, ChevronLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Step = 'passkey' | 'details';

export default function CandidateForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('passkey');
  const [code, setCode] = useState('');
  const [validating, setValidating] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [codeValid, setCodeValid] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleValidateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) { setCodeError('Please enter your access code.'); return; }
    setValidating(true);
    setCodeError('');
    try {
      const res = await fetch('/api/passkey/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json();
      if (!data.valid) {
        setCodeError(data.error || 'Invalid access code. Please check and try again.');
        setCodeValid(false);
      } else {
        setCodeValid(true);
        setForm((f) => ({
          ...f,
          name: data.candidateName || '',
          email: data.candidateEmail || '',
        }));
        setTimeout(() => setStep('details'), 600);
      }
    } catch {
      setCodeError('Something went wrong. Please try again.');
    } finally {
      setValidating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError('Please confirm your name and email.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, passkeyCode: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start interview');
      sessionStorage.setItem('candidateName', data.candidateName);
      router.push(`/interview/${data.interviewId}`);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div
      className="card"
      style={{ padding: 36, maxWidth: 460, width: '100%' }}
    >
      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
        {(['passkey', 'details'] as Step[]).map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
                background: step === s ? 'var(--indigo)' : (i === 0 && step === 'details') ? 'var(--success)' : 'var(--bg-secondary)',
                color: (step === s || (i === 0 && step === 'details')) ? 'white' : 'var(--text-faint)',
                border: step === s ? '2px solid var(--indigo-light)' : '1.5px solid var(--border)',
                transition: 'all 0.3s',
              }}
            >
              {i === 0 && step === 'details' ? <CheckCircle2 size={13} /> : i + 1}
            </div>
            <span style={{ fontSize: 13, color: step === s ? 'var(--indigo)' : 'var(--text-faint)', fontWeight: step === s ? 600 : 400 }}>
              {s === 'passkey' ? 'Verify Access' : 'Your Details'}
            </span>
            {i < 1 && <div style={{ width: 24, height: 1.5, background: step === 'details' ? 'var(--indigo)' : 'var(--border)', borderRadius: 1, transition: 'background 0.4s' }} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 'passkey' ? (
          <motion.div key="passkey" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>
              Enter Your Access Code
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28, lineHeight: 1.6 }}>
              You should have received a unique code via email when your resume was selected.
            </p>

            <form onSubmit={handleValidateCode} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
                  Access Code
                </label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: codeValid ? 'var(--success)' : 'var(--text-faint)' }} />
                  <input
                    id="passkey-input"
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: 42, fontFamily: 'monospace', fontSize: 17, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', borderColor: codeValid ? 'var(--success)' : codeError ? 'var(--danger)' : undefined }}
                    placeholder="ARIA-XXXXXX"
                    value={code}
                    onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeError(''); setCodeValid(false); }}
                    maxLength={12}
                    autoFocus
                  />
                  {codeValid && (
                    <CheckCircle2 size={17} color="var(--success)" style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }} />
                  )}
                </div>

                {codeError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 8 }}>
                    <XCircle size={14} color="var(--danger)" />
                    <p style={{ fontSize: 13, color: 'var(--danger)' }}>{codeError}</p>
                  </div>
                )}
                {codeValid && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 8 }}>
                    <CheckCircle2 size={14} color="var(--success)" />
                    <p style={{ fontSize: 13, color: 'var(--success)', fontWeight: 600 }}>Valid code! Loading your details…</p>
                  </div>
                )}
              </div>

              <button id="validate-code-btn" type="submit" className="btn-primary" style={{ justifyContent: 'center', marginTop: 4 }} disabled={validating || codeValid}>
                {validating ? <><Loader2 size={16} className="animate-spin" /> Verifying…</> : <>Verify Code <ArrowRight size={16} /></>}
              </button>
            </form>

            <p style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'center', marginTop: 20, lineHeight: 1.6 }}>
              Don't have a code? Your application must be reviewed first.{' '}
              <a href="mailto:careers@cuemath.com" style={{ color: 'var(--indigo)', textDecoration: 'none', fontWeight: 600 }}>Contact us</a>
            </p>
          </motion.div>
        ) : (
          <motion.div key="details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
            <button
              onClick={() => { setStep('passkey'); setCodeValid(false); }}
              className="btn-secondary"
              style={{ padding: '6px 12px', fontSize: 13, marginBottom: 20 }}
            >
              <ChevronLeft size={14} /> Back
            </button>

            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>
              Confirm Your Details
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28 }}>
              Your details are pre-filled from your application. Review and confirm.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
                  Full Name *
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                  <input
                    id="candidate-name"
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: 42 }}
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
                  Email Address *
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                  <input
                    id="candidate-email"
                    type="email"
                    className="form-input"
                    style={{ paddingLeft: 42, background: 'var(--bg-secondary)' }}
                    value={form.email}
                    readOnly
                  />
                </div>
                <p style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 5 }}>Locked to your registered email</p>
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
                  Phone Number <span style={{ fontWeight: 400, color: 'var(--text-faint)' }}>(optional)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                  <input
                    id="candidate-phone"
                    type="tel"
                    className="form-input"
                    style={{ paddingLeft: 42 }}
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
              </div>

              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 14px', background: 'var(--danger-bg)', borderRadius: 8, border: '1px solid #fecaca' }}>
                  <XCircle size={15} color="var(--danger)" />
                  <p style={{ fontSize: 13, color: 'var(--danger)' }}>{error}</p>
                </div>
              )}

              <button
                id="start-interview-btn"
                type="submit"
                className="btn-primary"
                style={{ marginTop: 8, justifyContent: 'center' }}
                disabled={loading}
              >
                {loading ? <><Loader2 size={16} className="animate-spin" /> Setting up your interview…</> : <>Begin Interview <ArrowRight size={16} /></>}
              </button>
            </form>

            <p style={{ fontSize: 12, color: 'var(--text-faint)', textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
              By continuing, you consent to your voice being recorded and analyzed for this application.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
