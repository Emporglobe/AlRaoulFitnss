import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest){
  try{
    const raw = await req.text();
    if (!raw || !raw.trim()) {
      return NextResponse.json({ ok:false, error:'empty body' }, { status:400 });
    }

    // Accept: single JSON, array JSON, NDJSON (one JSON per line)
    let items:any[] = [];
    try {
      const parsed = JSON.parse(raw);
      items = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      // try NDJSON
      const lines = raw.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
      for (const line of lines) {
        try { items.push(JSON.parse(line)); } catch {}
      }
    }

    if (!items.length) {
      return NextResponse.json({ ok:false, error:'could not parse JSON' }, { status:400 });
    }

    const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

    const rows = items.map((a:any)=>({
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
      raw: a
    }));

    const { error } = await supa.from('activities').upsert(rows, { onConflict:'id' });
    if (error) return NextResponse.json({ ok:false, error: error.message }, { status:500 });

    return NextResponse.json({ ok:true, inserted: rows.length });
  }catch(e:any){
    return NextResponse.json({ ok:false, error: e.message||'unknown' }, { status:500 });
  }
}
