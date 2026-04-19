import { NextRequest, NextResponse } from 'next/server';
import { groq } from '@/lib/groq';
import { getSupabaseAdmin } from '@/lib/supabase';
import { buildAssessmentPrompt, parseAssessment } from '@/lib/assessment-generator';

export async function POST(request: NextRequest) {
  try {
    const { interviewId } = await request.json();

    if (!interviewId) {
      return NextResponse.json({ error: 'Interview ID required' }, { status: 400 });
    }

    const sb = getSupabaseAdmin();
    // Fetch interview + candidate info
    const { data: interview, error: intErr } = await sb
      .from('interviews')
      .select('*, candidates(name)')
      .eq('id', interviewId)
      .single();

    if (intErr || !interview) throw intErr || new Error('Interview not found');

    // Fetch all conversation turns
    const { data: turns, error: turnsErr } = await sb
      .from('conversation_turns')
      .select('*')
      .eq('interview_id', interviewId)
      .order('turn_index', { ascending: true });

    if (turnsErr) throw turnsErr;

    if (!turns || turns.length < 4) {
      return NextResponse.json({ error: 'Not enough conversation data to assess' }, { status: 400 });
    }

    // Build transcript string
    const transcript = turns
      .map((t) => `${t.speaker === 'ai' ? 'Aria (Interviewer)' : 'Candidate'}: ${t.content}`)
      .join('\n\n');

    const candidateName = (interview.candidates as { name: string })?.name || 'Candidate';
    const prompt = buildAssessmentPrompt(transcript, candidateName);

    // Generate assessment via Groq
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 1000,
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    const assessment = parseAssessment(raw);

    // Save assessment to Supabase
    const { data: savedAssessment, error: assessErr } = await sb
      .from('assessments')
      .insert({
        interview_id: interviewId,
        ...assessment,
      })
      .select()
      .single();

    if (assessErr) throw assessErr;

    // Mark interview as completed
    await sb.from('interviews').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', interviewId);

    return NextResponse.json({ assessment: savedAssessment });
  } catch (error) {
    console.error('[/api/assess]', error);
    return NextResponse.json({ error: 'Assessment generation failed' }, { status: 500 });
  }
}
