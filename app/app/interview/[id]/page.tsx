'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AIAvatar from '@/components/AIAvatar';
import VoiceRecorder from '@/components/VoiceRecorder';
import TranscriptFeed from '@/components/TranscriptFeed';
import { SkipForward, Star, Clock, Video, VideoOff } from 'lucide-react';

type AvatarState = 'idle' | 'speaking' | 'listening' | 'processing';

interface Turn {
  speaker: 'ai' | 'candidate';
  content: string;
}

const STAGES = ['Welcome', 'Background', 'Simplify', 'Empathy', 'Closing'];

export default function InterviewPage() {
  const { id: interviewId } = useParams<{ id: string }>();
  const router = useRouter();

  const [turns, setTurns] = useState<Turn[]>([]);
  const [stage, setStage] = useState(1);
  const [avatarState, setAvatarState] = useState<AvatarState>('idle');
  const [vadDisabled, setVadDisabled] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [candidateName, setCandidateName] = useState('');

  // Camera state
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // Timer
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const interviewStartRef = useRef(Date.now());

  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Format elapsed time
  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // Start timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - interviewStartRef.current) / 1000));
    }, 1000);
    return () => clearInterval(timerRef.current ?? undefined);
  }, []);

  // Camera toggle
  const toggleCamera = useCallback(async () => {
    if (cameraOn) {
      cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 240 }, audio: false });
        cameraStreamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; }
        setCameraOn(true);
        setCameraError(false);
      } catch {
        setCameraError(true);
      }
    }
  }, [cameraOn]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => { cameraStreamRef.current?.getTracks().forEach((t) => t.stop()); };
  }, []);

  // TTS
  const speak = useCallback((text: string, onEnd: () => void) => {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.93;
    utter.pitch = 1.05;
    utter.volume = 1;
    const tryVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const preferred = ['Google UK English Female', 'Samantha', 'Karen', 'Victoria', 'Google US English'];
      for (const name of preferred) {
        const v = voices.find((v) => v.name.includes(name));
        if (v) { utter.voice = v; break; }
      }
    };
    if (window.speechSynthesis.getVoices().length > 0) tryVoice();
    else window.speechSynthesis.addEventListener('voiceschanged', tryVoice, { once: true });
    utter.onend = onEnd;
    utter.onerror = onEnd;
    synthRef.current = utter;
    setAvatarState('speaking');
    window.speechSynthesis.speak(utter);
  }, []);

  // Init interview
  const initInterview = useCallback(async (name: string) => {
    try {
      setAvatarState('processing');
      const res = await fetch('/api/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviewId, candidateName: name, turns: [], stage: 1, candidateText: null }),
      });
      const data = await res.json();
      const aiTurn: Turn = { speaker: 'ai', content: data.response };
      setTurns([aiTurn]);
      setStage(data.nextStage || 1);
      speak(data.response, () => {
        setAvatarState('listening');
        setVadDisabled(false);
      });
    } catch (e) {
      console.error(e);
    }
  }, [interviewId, speak]);

  useEffect(() => {
    const name = sessionStorage.getItem('candidateName') || 'there';
    setCandidateName(name);
    initInterview(name);
  }, []);

  // Process recording (from VAD auto or manual stop)
  const processRecording = useCallback(async (blob: Blob) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setIsRecording(false);
    setVadDisabled(true);
    setAvatarState('processing');
    try {
      const formData = new FormData();
      formData.append('audio', blob, 'recording.webm');
      const transcribeRes = await fetch('/api/transcribe', { method: 'POST', body: formData });
      const { text } = await transcribeRes.json();

      if (!text || text.trim().length < 2) {
        setAvatarState('listening');
        setVadDisabled(false);
        setIsProcessing(false);
        return;
      }

      const candidateTurn: Turn = { speaker: 'candidate', content: text };
      const newTurns = [...turns, candidateTurn];
      setTurns(newTurns);

      const respondRes = await fetch('/api/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviewId, candidateName, turns: newTurns, stage, candidateText: text }),
      });
      const data = await respondRes.json();
      const aiTurn: Turn = { speaker: 'ai', content: data.response };
      setTurns((prev) => [...prev, aiTurn]);
      setStage(data.nextStage || stage);
      setIsProcessing(false);

      if (data.shouldEnd) {
        speak(data.response, async () => {
          await fetch('/api/assess', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ interviewId }) });
          router.push(`/complete/${interviewId}`);
        });
      } else {
        speak(data.response, () => {
          setAvatarState('listening');
          setVadDisabled(false);
        });
      }
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
      setAvatarState('listening');
      setVadDisabled(false);
    }
  }, [turns, stage, interviewId, candidateName, speak, router, isProcessing]);

  // Skip current question — send a blank / "skip" signal to AI
  const handleSkip = useCallback(async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setVadDisabled(true);
    setAvatarState('processing');
    setIsRecording(false);
    window.speechSynthesis.cancel();

    const skipTurn: Turn = { speaker: 'candidate', content: '[Skipped this question]' };
    const newTurns = [...turns, skipTurn];
    setTurns(newTurns);

    try {
      const respondRes = await fetch('/api/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviewId, candidateName, turns: newTurns, stage, candidateText: 'I would like to skip this question and move on.' }),
      });
      const data = await respondRes.json();
      const aiTurn: Turn = { speaker: 'ai', content: data.response };
      setTurns((prev) => [...prev, aiTurn]);
      setStage(data.nextStage || stage);
      setIsProcessing(false);

      if (data.shouldEnd) {
        speak(data.response, async () => {
          await fetch('/api/assess', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ interviewId }) });
          router.push(`/complete/${interviewId}`);
        });
      } else {
        speak(data.response, () => {
          setAvatarState('listening');
          setVadDisabled(false);
        });
      }
    } catch {
      setIsProcessing(false);
      setAvatarState('listening');
      setVadDisabled(false);
    }
  }, [turns, stage, interviewId, candidateName, speak, router, isProcessing]);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderBottom: '1px solid var(--border)', flexShrink: 0, background: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(79,70,229,0.25)' }}>
            <Star size={15} color="white" fill="white" />
          </div>
          <div>
            <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--text-primary)' }}>Cuemath Interview</span>
            {candidateName && <span style={{ marginLeft: 8, fontSize: 13, color: 'var(--text-faint)' }}>· {candidateName}</span>}
          </div>
        </div>

        {/* Stage stepper */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {STAGES.map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', fontSize: 11, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: i + 1 < stage ? 'var(--success)' : i + 1 === stage ? 'var(--indigo)' : 'var(--bg-secondary)',
                color: i + 1 <= stage ? 'white' : 'var(--text-faint)',
                border: i + 1 === stage ? '2px solid var(--indigo-bright)' : '1.5px solid var(--border)',
                transition: 'all 0.3s',
              }}>
                {i + 1 < stage ? '✓' : i + 1}
              </div>
              {i < STAGES.length - 1 && (
                <div style={{ width: 18, height: 2, borderRadius: 1, background: i + 1 < stage ? 'var(--indigo)' : 'var(--border)', transition: 'background 0.3s' }} />
              )}
            </div>
          ))}
        </div>

        {/* Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-secondary)', padding: '6px 14px', borderRadius: 20, border: '1px solid var(--border)' }}>
          <Clock size={13} color="var(--text-faint)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{formatTime(elapsed)}</span>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '300px 1fr', overflow: 'hidden' }}>
        {/* Left panel */}
        <div style={{ borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, padding: '28px 20px', background: '#ffffff', overflow: 'hidden' }}>
          <AIAvatar state={avatarState} size={150} />

          {/* Camera feed */}
          <div style={{ width: '100%', position: 'relative' }}>
            <div style={{ position: 'relative', width: '100%', borderRadius: 12, overflow: 'hidden', background: 'var(--bg-secondary)', border: '1.5px solid var(--border)', aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: cameraOn ? 'block' : 'none', transform: 'scaleX(-1)' }}
              />
              {!cameraOn && (
                <div style={{ textAlign: 'center', padding: 16 }}>
                  <VideoOff size={28} color="var(--text-faint)" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>
                    {cameraError ? 'Camera unavailable' : 'Camera is off'}
                  </p>
                </div>
              )}
              {cameraOn && (
                <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(220,38,38,0.9)', borderRadius: 100, padding: '3px 9px', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'white' }} className="animate-recording" />
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'white' }}>LIVE</span>
                </div>
              )}
            </div>
            <button
              onClick={toggleCamera}
              className="btn-secondary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 8, fontSize: 13, padding: '8px 16px' }}
            >
              {cameraOn ? <><VideoOff size={14} /> Turn off camera</> : <><Video size={14} /> Turn on camera</>}
            </button>
          </div>

          {/* Stage label */}
          <div style={{ width: '100%', textAlign: 'center', padding: '10px 16px', background: 'var(--indigo-bg)', borderRadius: 10, border: '1px solid #c7d2fe' }}>
            <p style={{ fontSize: 11, color: 'var(--indigo)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>
              Stage {stage} of 5
            </p>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--indigo)' }}>{STAGES[stage - 1]}</p>
          </div>
        </div>

        {/* Right panel: transcript + controls */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-primary)' }}>
          {/* Transcript */}
          <div style={{ flex: 1, padding: '20px 28px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {turns.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--indigo-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Star size={22} color="var(--indigo)" />
                </div>
                <p style={{ color: 'var(--text-faint)', fontSize: 15 }}>Starting your interview with Aria…</p>
              </div>
            ) : (
              <TranscriptFeed turns={turns} isProcessing={isProcessing} />
            )}
          </div>

          {/* Bottom controls */}
          <div style={{ flexShrink: 0, borderTop: '1px solid var(--border)', background: '#ffffff', padding: '16px 28px' }}>
            <VoiceRecorder
              onRecordingComplete={processRecording}
              isDisabled={vadDisabled}
              onRecordingStateChange={setIsRecording}
            />

            <div style={{ display: 'flex', gap: 10, marginTop: 12, justifyContent: 'center' }}>
              {/* Skip button */}
              <button
                id="skip-btn"
                onClick={handleSkip}
                disabled={vadDisabled || isProcessing}
                className="btn-secondary"
                style={{ fontSize: 13, padding: '8px 18px' }}
                title="Skip this question"
              >
                <SkipForward size={15} /> Skip Question
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
