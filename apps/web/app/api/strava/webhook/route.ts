import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');
  if (mode === 'subscribe' && token === process.env.STRAVA_VERIFY_TOKEN) {
    return NextResponse.json({ 'hub.challenge': challenge });
  }
  return NextResponse.json({ error: 'bad_token' }, { status: 403 });
}

export async function POST(req: NextRequest) {
  const event = await req.json();
  await supabase.from('strava_events').insert({
    object_type: event.object_type,
    object_id: String(event.object_id || ''),
    aspect_type: event.aspect_type,
    updates: event.updates || {},
    owner_id: String(event.owner_id || ''),
    subscription_id: event.subscription_id || null,
    event_time: new Date((event.event_time || (Date.now()/1000)) * 1000).toISOString()
  }).catch(()=>{});
  return NextResponse.json({ received: true });
}
