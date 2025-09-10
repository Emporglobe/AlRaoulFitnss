import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    if (process.env.ALLOW_IMAGE_GEN !== 'true') {
      return NextResponse.json(
        { ok: false, error: 'Image generation disabled (set ALLOW_IMAGE_GEN=true in .env.local).' },
        { status: 400 }
      );
    }
    const { prompt, size = '1024x1024' } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ ok: false, error: 'OPENAI_API_KEY missing.' }, { status: 400 });
    }
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ model: 'gpt-image-1', prompt, size })
    });
    const bodyText = await res.text();
    let json: any;
    try { json = JSON.parse(bodyText); } catch {}
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: json?.error?.message || bodyText || 'Image API error' }, { status: res.status });
    }
    const b64 = json?.data?.[0]?.b64_json;
    if (!b64) {
      return NextResponse.json({ ok: false, error: 'No image returned.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, dataUrl: `data:image/png;base64,${b64}` });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Server error' }, { status: 500 });
  }
}
