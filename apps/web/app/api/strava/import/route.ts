import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let text = await req.text();
  text = text.trim();
  if (!text) {
    return NextResponse.json({ ok: false, error: 'Empty body' }, { status: 400 });
  }

  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const arr = Array.isArray(body) ? body : [body];
  const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

  const rows = arr.map((a: any) => ({
    id: a.id,
    athlete_id: a.athlete?.id || a.athlete_id || null,
    name: a.name || null,
    distance: a.distance || null,
    moving_time: a.moving_time || null,
    elapsed_time: a.elapsed_time || null,
    total_elevation_gain: a.total_elevation_gain || null,
    type: a.type || null,
    start_date: a.start_date || a.start_date_local || null,
    average_speed: a.average_speed || null,
    max_speed: a.max_speed || null,
    raw: a,
  }));

  const { error } = await supa.from('activities').upsert(rows, { onConflict: 'id' });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, inserted: rows.length });
}
