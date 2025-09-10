// apps/web/app/api/strava/oauth/save-sample/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { error } = await supabase.from('strava_tokens').insert({
    access_token: body?.strava?.access_token,
    refresh_token: body?.strava?.refresh_token,
    expires_at: body?.strava?.expires_at,
    athlete: body?.strava?.athlete || body?.strava || body
  });
  if (error) return NextResponse.json({ ok:false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok:true });
}
