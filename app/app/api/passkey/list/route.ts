import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from('passkeys')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ passkeys: data });
  } catch (error) {
    console.error('[/api/passkey/list]', error);
    return NextResponse.json({ error: 'Failed to fetch passkeys' }, { status: 500 });
  }
}
