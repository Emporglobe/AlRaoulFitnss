// apps/web/app/api/images/generate/route.ts
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Lazy import OpenAI only if we have a key
async function openaiGenerate(prompt: string, size: string) {
  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  // IMPORTANT: do NOT send `response_format` — it's not supported here
  const r = await client.images.generate({
    model: 'gpt-image-1',
    prompt,
    size,
    // n is 1 by default
  });

  const b64 = r.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image returned from OpenAI');
  return { b64 };
}

function pollinationsUrl(prompt: string, size: string) {
  // size like "1024x1024"
  const [w, h] = size.split('x').map(Number);
  // Pollinations is public/free; returns a direct image URL
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(
    prompt
  )}?width=${w}&height=${h}&n=1&seed=${Date.now()}`;
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, provider = 'auto', size = '1024x1024' } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'Missing prompt' },
        { status: 400 }
      );
    }

    // If provider=free or we lack OPENAI_API_KEY, use Pollinations (no key)
    const usePollinations =
      provider === 'free' || !process.env.OPENAI_API_KEY || provider === 'pollinations';

    if (usePollinations) {
      const url = pollinationsUrl(prompt, size);
      return NextResponse.json({ ok: true, provider: 'pollinations', url });
    }

    // Try OpenAI
    const { b64 } = await openaiGenerate(prompt, size);
    return NextResponse.json({ ok: true, provider: 'openai', b64 });

  } catch (err: any) {
    // bubble up structured OpenAI errors if present
    const msg = err?.message || 'Image generation failed';
    const detail = err?.response?.data || null;
    return NextResponse.json(
      { ok: false, error: msg, detail },
      { status: 500 }
    );
  }
}
