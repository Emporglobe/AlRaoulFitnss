// apps/web/app/api/images/generate/route.ts
import { NextRequest, NextResponse } from 'next/server';

// We import OpenAI lazily so dev server boots even without the package.
async function generateWithOpenAI(prompt: string, size: '256x256'|'512x512'|'1024x1024') {
  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  // Do NOT send response_format — it causes “unknown_parameter”
  const res = await client.images.generate({
    model: 'gpt-image-1',
    prompt,
    size,
  });

  // OpenAI returns base64 data under data[].b64_json
  const urls = (res.data || [])
    .map((d: any) => d?.b64_json)
    .filter(Boolean)
    .map((b64: string) => `data:image/png;base64,${b64}`);

  return urls;
}

function placeholderURLs(prompt: string, size: string) {
  // Lightweight fallback for when no key or org not verified.
  // Uses picsum.photos just so the UI doesn’t break.
  const seed = encodeURIComponent(prompt || 'fitness');
  const [w, h] = size.split('x').map(Number);
  const url = `https://picsum.photos/seed/${seed}/${w}/${h}`;
  return [url];
}

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const prompt = (body?.prompt || '').toString().trim();
    const size = (body?.size || '512x512').toString();

    if (!prompt) {
      return NextResponse.json({ ok: false, error: 'Missing prompt' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();

    if (!apiKey) {
      // No key: return placeholders so the screen still works
      return NextResponse.json({ ok: true, via: 'placeholder', urls: placeholderURLs(prompt, size) });
    }

    try {
      const urls = await generateWithOpenAI(prompt, size as any);
      return NextResponse.json({ ok: true, via: 'openai', urls });
    } catch (e: any) {
      // If org not verified or model not allowed, surface a clear message + placeholders
      const msg = e?.response?.data?.error?.message || e?.message || 'Image generation failed';
      return NextResponse.json({
        ok: true,
        via: 'fallback',
        warning: msg,
        urls: placeholderURLs(prompt, size),
      }, { status: 200 });
    }
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Server error' }, { status: 500 });
  }
}
