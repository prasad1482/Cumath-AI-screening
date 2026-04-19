import { NextRequest, NextResponse } from 'next/server';
import { groq } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    // Groq Whisper transcription
    const transcription = await groq.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-large-v3',
      language: 'en',
      response_format: 'json',
    });

    const text = transcription.text?.trim() || '';

    return NextResponse.json({ text });
  } catch (error) {
    console.error('[/api/transcribe]', error);
    return NextResponse.json({ error: 'Transcription failed' }, { status: 500 });
  }
}
