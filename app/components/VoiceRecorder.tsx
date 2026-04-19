'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { Mic, MicOff, Square } from 'lucide-react';

interface VoiceRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  isDisabled: boolean;
  onRecordingStateChange?: (recording: boolean) => void;
}

const SILENCE_THRESHOLD = 10;
const SILENCE_DURATION_MS = 2200;
const MIN_SPEECH_DURATION_MS = 700;

export default function VoiceRecorder({ onRecordingComplete, isDisabled, onRecordingStateChange }: VoiceRecorderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const vadIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const animFrameRef = useRef<number>(0);
  const isRecordingRef = useRef(false);
  const speechStartRef = useRef(0);
  const [isRecordingState, setIsRecordingState] = useState(false);
  const [vadReady, setVadReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setRecording = (val: boolean) => {
    isRecordingRef.current = val;
    setIsRecordingState(val);
    onRecordingStateChange?.(val);
  };

  const startRecording = useCallback((stream: MediaStream) => {
    if (isRecordingRef.current) return;
    chunksRef.current = [];
    let mimeType = 'audio/webm;codecs=opus';
    if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = 'audio/webm';
    if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = '';
    const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    mr.start(100);
    mediaRecorderRef.current = mr;
    setRecording(true);
    speechStartRef.current = Date.now();
  }, []);

  const stopAndProcess = useCallback(() => {
    if (!isRecordingRef.current || !mediaRecorderRef.current) return;
    setRecording(false);
    const mr = mediaRecorderRef.current;
    mr.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      if (blob.size > 1000) onRecordingComplete(blob);
      chunksRef.current = [];
    };
    mr.stop();
    mediaRecorderRef.current = null;
  }, [onRecordingComplete]);

  const cancelRecording = useCallback(() => {
    if (!isRecordingRef.current || !mediaRecorderRef.current) return;
    setRecording(false);
    mediaRecorderRef.current.stop();
    mediaRecorderRef.current = null;
    chunksRef.current = [];
  }, []);

  // Manual stop — user clicks "Stop & Submit"
  const handleManualStop = useCallback(() => {
    if (!isRecordingRef.current) return;
    if (silenceTimerRef.current) { clearTimeout(silenceTimerRef.current); silenceTimerRef.current = null; }
    const speechDuration = Date.now() - speechStartRef.current;
    if (speechDuration >= MIN_SPEECH_DURATION_MS) {
      stopAndProcess();
    } else {
      cancelRecording();
    }
  }, [stopAndProcess, cancelRecording]);

  // Draw colour waveform on canvas
  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;
    const ctx = canvas.getContext('2d')!;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    const bars = 48;
    const step = Math.floor(bufferLength / bars);
    const barW = width / bars;

    for (let i = 0; i < bars; i++) {
      const raw = dataArray[i * step] / 255;
      const barH = Math.max(3, raw * height * 0.9);
      const x = i * barW;
      const y = (height - barH) / 2;
      const alpha = 0.3 + raw * 0.7;
      ctx.fillStyle = isRecordingRef.current
        ? `rgba(220, 38, 38, ${alpha})`      // red when recording
        : `rgba(79, 70, 229, ${alpha})`;     // indigo otherwise
      ctx.beginPath();
      (ctx as any).roundRect(x + 1.5, y, barW - 3, barH, 2);
      ctx.fill();
    }

    animFrameRef.current = requestAnimationFrame(drawWaveform);
  }, []);

  const startVAD = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      drawWaveform();
      setVadReady(true);

      vadIntervalRef.current = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / bufferLength;

        if (avg > SILENCE_THRESHOLD) {
          if (silenceTimerRef.current) { clearTimeout(silenceTimerRef.current); silenceTimerRef.current = null; }
          if (!isRecordingRef.current) startRecording(stream);
        } else if (isRecordingRef.current) {
          if (!silenceTimerRef.current) {
            silenceTimerRef.current = setTimeout(() => {
              const speechDuration = Date.now() - speechStartRef.current;
              silenceTimerRef.current = null;
              if (speechDuration >= MIN_SPEECH_DURATION_MS) stopAndProcess();
              else cancelRecording();
            }, SILENCE_DURATION_MS);
          }
        }
      }, 80);
    } catch {
      setError('Microphone access denied. Please allow microphone permission and refresh.');
    }
  }, [drawWaveform, startRecording, stopAndProcess, cancelRecording]);

  const stopVAD = useCallback(() => {
    if (vadIntervalRef.current) clearInterval(vadIntervalRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    cancelAnimationFrame(animFrameRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioContextRef.current?.close();
    setVadReady(false);
    setRecording(false);
  }, []);

  useEffect(() => {
    if (!isDisabled) startVAD();
    else stopVAD();
    return stopVAD;
  }, [isDisabled]);

  if (error) {
    return (
      <div className="card" style={{ padding: '12px 16px', borderColor: '#fecaca', background: 'var(--danger-bg)', textAlign: 'center' }}>
        <p style={{ color: 'var(--danger)', fontSize: 13 }}>{error}</p>
      </div>
    );
  }

  const statusText = isDisabled
    ? 'Microphone paused'
    : !vadReady
      ? 'Initializing microphone…'
      : isRecordingState
        ? 'Recording your answer…'
        : 'Speak your answer — auto-detected';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      {/* Waveform */}
      <div
        className="card"
        style={{
          padding: '10px 14px',
          borderColor: isRecordingState ? '#fecaca' : isDisabled ? 'var(--border)' : '#c7d2fe',
          transition: 'border-color 0.3s',
        }}
      >
        <canvas
          ref={canvasRef}
          width={440}
          height={52}
          style={{ display: 'block', width: '100%', height: 52, opacity: isDisabled ? 0.35 : 1, transition: 'opacity 0.3s' }}
        />
      </div>

      {/* Status row + stop button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        {/* Mic indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: isRecordingState ? 'var(--danger-bg)' : isDisabled ? 'var(--bg-secondary)' : 'var(--indigo-bg)',
              border: `1.5px solid ${isRecordingState ? '#fecaca' : isDisabled ? 'var(--border)' : '#c7d2fe'}`,
            }}
          >
            {isDisabled
              ? <MicOff size={14} color="var(--text-faint)" />
              : isRecordingState
                ? <div className="animate-recording" style={{ width: 10, height: 10, borderRadius: '50%' }} />
                : <Mic size={14} color="var(--indigo)" />
            }
          </div>
          <span style={{ fontSize: 13, color: isRecordingState ? 'var(--danger)' : 'var(--text-secondary)', fontWeight: isRecordingState ? 600 : 400 }}>
            {statusText}
          </span>
        </div>

        {/* Stop & Submit button — only visible when recording */}
        {isRecordingState && (
          <button
            id="stop-and-submit-btn"
            onClick={handleManualStop}
            className="btn-danger"
            style={{ padding: '8px 16px', fontSize: 13 }}
          >
            <Square size={13} fill="currentColor" /> Stop & Submit
          </button>
        )}
      </div>
    </div>
  );
}
