import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { name, email, phone, passkeyCode } = await request.json();

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }

    if (!passkeyCode) {
      return NextResponse.json({ error: 'Access code is required' }, { status: 400 });
    }

    const sb = getSupabaseAdmin();
    const isDemo = passkeyCode.trim().toUpperCase() === 'DEMO-CUEMATH';

    if (!isDemo) {
      // Re-validate and atomically mark passkey as used
      const { data: passkey, error: pkError } = await sb
        .from('passkeys')
        .select('*')
        .eq('code', passkeyCode.trim().toUpperCase())
        .eq('used', false)
        .single();

      if (pkError || !passkey) {
        return NextResponse.json({ error: 'Invalid or already-used access code' }, { status: 400 });
      }

      // Create candidate
      const { data: candidate, error: candidateError } = await sb
        .from('candidates')
        .insert({ name: name.trim(), email: email.trim(), phone: phone?.trim() || null })
        .select()
        .single();

      if (candidateError) throw candidateError;

      // Create interview session
      const { data: interview, error: interviewError } = await sb
        .from('interviews')
        .insert({ candidate_id: candidate.id, status: 'in_progress' })
        .select()
        .single();

      if (interviewError) throw interviewError;

      // Mark passkey as used
      await sb
        .from('passkeys')
        .update({ used: true, used_at: new Date().toISOString(), interview_id: interview.id })
        .eq('id', passkey.id);

      return NextResponse.json({
        interviewId: interview.id,
        candidateId: candidate.id,
        candidateName: candidate.name,
      });
    }

    // ── Demo flow: no passkey DB check, reusable ─────────────────────────────
    const { data: candidate, error: candidateError } = await sb
      .from('candidates')
      .insert({ name: name.trim(), email: email.trim(), phone: phone?.trim() || null })
      .select()
      .single();

    if (candidateError) throw candidateError;

    const { data: interview, error: interviewError } = await sb
      .from('interviews')
      .insert({ candidate_id: candidate.id, status: 'in_progress' })
      .select()
      .single();

    if (interviewError) throw interviewError;
    // ─────────────────────────────────────────────────────────────────────────

    return NextResponse.json({
      interviewId: interview.id,
      candidateId: candidate.id,
      candidateName: candidate.name,
    });
  } catch (error) {
    console.error('[/api/interview]', error);
    return NextResponse.json({ error: 'Failed to create interview session' }, { status: 500 });
  }
}
