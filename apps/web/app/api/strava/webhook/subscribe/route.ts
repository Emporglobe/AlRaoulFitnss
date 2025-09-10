import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export async function POST() {
  const r = await fetch('https://www.strava.com/api/v3/push_subscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/strava/webhook`,
      verify_token: process.env.STRAVA_VERIFY_TOKEN
    })
  });
  const data = await r.json();
  return NextResponse.json({ ok: r.ok, data });
}
