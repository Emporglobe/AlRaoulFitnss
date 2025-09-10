import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  if (!code) return NextResponse.json({ error: 'missing_code' }, { status: 400 });
  const body = new URLSearchParams({
    client_id: process.env.STRAVA_CLIENT_ID!,
    client_secret: process.env.STRAVA_CLIENT_SECRET!,
    code,
    grant_type: 'authorization_code'
  });
  const r = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body
  });
  if (!r.ok) return NextResponse.json({ error: 'token_exchange_failed' }, { status: 500 });
  const data = await r.json();
  await supabase.from('strava_tokens').upsert({
    user_id: null,
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at,
    athlete: data.athlete,
    updated_at: new Date().toISOString()
  });
  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/strava?connected=1`);
}
