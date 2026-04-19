import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { sendPasskeyEmail } from '@/lib/email';

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars
  let code = 'ARIA-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function POST(request: NextRequest) {
  try {
    const { candidateName, candidateEmail } = await request.json();

    if (!candidateName?.trim() || !candidateEmail?.trim()) {
      return NextResponse.json({ error: 'Candidate name and email are required' }, { status: 400 });
    }

    // Generate a unique code (retry if collision unlikely but handled)
    const sb = getSupabaseAdmin();
    let code = generateCode();
    let attempts = 0;
    while (attempts < 5) {
      const { data: existing } = await sb.from('passkeys').select('id').eq('code', code).single();
      if (!existing) break;
      code = generateCode();
      attempts++;
    }

    // Insert passkey
    const { data: passkey, error: insertError } = await sb
      .from('passkeys')
      .insert({
        code,
        candidate_name: candidateName.trim(),
        candidate_email: candidateEmail.trim().toLowerCase(),
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // Send email automatically
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    await sendPasskeyEmail({
      toName: candidateName.trim(),
      toEmail: candidateEmail.trim(),
      passkey: code,
      interviewUrl: appUrl,
    });

    return NextResponse.json({ success: true, code, passkeyId: passkey.id });
  } catch (error: any) {
    console.error('[/api/passkey/generate]', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to generate passkey' },
      { status: 500 }
    );
  }
}
