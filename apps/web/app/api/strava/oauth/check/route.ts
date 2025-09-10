// apps/web/app/api/strava/oauth/check/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  // single row demo (no auth): pick latest token if exists
  const t = await supabase.from('strava_tokens').select('*').order('updated_at',{ascending:false}).limit(1);
  return NextResponse.json({ ok:true, strava: t.data?.[0] || null });
}
