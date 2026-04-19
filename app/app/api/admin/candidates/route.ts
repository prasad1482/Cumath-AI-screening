import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const sb = getSupabaseAdmin();
    // Fetch all candidates with their interviews and assessments
    const { data, error } = await sb
      .from('interviews')
      .select(`
        id,
        status,
        started_at,
        completed_at,
        candidates (
          id,
          name,
          email,
          phone,
          created_at
        ),
        assessments (
          communication_clarity,
          patience_empathy,
          ability_to_simplify,
          warmth_encouragement,
          english_fluency,
          overall_score,
          recommendation,
          strengths,
          concerns,
          summary,
          created_at
        ),
        conversation_turns (
          speaker,
          content,
          turn_index,
          created_at
        )
      `)
      .order('started_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ interviews: data });
  } catch (error) {
    console.error('[/api/admin/candidates]', error);
    return NextResponse.json({ error: 'Failed to fetch candidates' }, { status: 500 });
  }
}
