import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code?.trim()) {
      return NextResponse.json({ valid: false, error: 'Code is required' }, { status: 400 });
    }

    // ── Demo bypass for evaluators ──────────────────────────────────────────
    if (code.trim().toUpperCase() === 'DEMO-CUEMATH') {
      return NextResponse.json({
        valid: true,
        candidateName: 'Demo Candidate',
        candidateEmail: 'demo@cuemath.com',
      });
    }
    // ────────────────────────────────────────────────────────────────────────

    const sb = getSupabaseAdmin();
    const { data: passkey, error } = await sb
      .from('passkeys')
      .select('*')
      .eq('code', code.trim().toUpperCase())
      .single();

    if (error || !passkey) {
      return NextResponse.json({ valid: false, error: 'Invalid access code' });
    }

    if (passkey.used) {
      return NextResponse.json({ valid: false, error: 'This code has already been used' });
    }

    return NextResponse.json({
      valid: true,
      candidateName: passkey.candidate_name,
      candidateEmail: passkey.candidate_email,
    });
  } catch (error) {
    console.error('[/api/passkey/validate]', error);
    return NextResponse.json({ valid: false, error: 'Validation failed' }, { status: 500 });
  }
}
