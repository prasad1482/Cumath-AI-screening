import { NextRequest, NextResponse } from 'next/server';
import { groq } from '@/lib/groq';
import { getSupabaseAdmin } from '@/lib/supabase';
import { buildSystemPrompt, parseAIResponse, ConversationTurn } from '@/lib/interview-engine';

export async function POST(request: NextRequest) {
  try {
    const { interviewId, candidateName, turns, stage, candidateText } = await request.json();

    const sb = getSupabaseAdmin();
    // Save candidate turn to DB first
    if (candidateText && interviewId) {
      await sb.from('conversation_turns').insert({
        interview_id: interviewId,
        speaker: 'candidate',
        content: candidateText,
        turn_index: turns.length,
      });
    }

    // Build conversation history for the LLM
    const systemPrompt = buildSystemPrompt(candidateName, stage, turns.length);
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...turns.map((t: ConversationTurn) => ({
        role: t.speaker === 'ai' ? ('assistant' as const) : ('user' as const),
        content: t.content,
      })),
    ];

    // Call Groq LLaMA
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.75,
      max_tokens: 600,
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    const result = parseAIResponse(raw);

    // Save AI turn to DB
    if (interviewId) {
      await sb.from('conversation_turns').insert({
        interview_id: interviewId,
        speaker: 'ai',
        content: result.response,
        turn_index: turns.length + 1,
      });

      // If ending, update interview status
      if (result.shouldEnd) {
        await sb
          .from('interviews')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            duration_seconds: Math.floor((Date.now() - Date.now()) / 1000), // will be calculated properly
          })
          .eq('id', interviewId);
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('[/api/respond]', error);
    return NextResponse.json(
      {
        response: "I'm sorry, I didn't quite catch that. Could you repeat your answer?",
        nextStage: 1,
        shouldEnd: false,
      },
      { status: 200 } // Return 200 so the interview can continue
    );
  }
}
