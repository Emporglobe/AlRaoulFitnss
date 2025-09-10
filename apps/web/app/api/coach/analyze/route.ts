import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function buildSystemPrompt(mode: string) {
  const base =
    "You are PhD Coach, a concise, evidence-based fitness assistant. Write clear, actionable advice. " +
    "When you list workouts, include sets × reps and an RPE (or %1RM) range. For diet, include macronutrient targets and food examples. " +
    "Keep paragraphs short and use lists when helpful.";
  if (mode === 'qa') return base + " Answer the user's question directly.";
  if (mode === 'workout') return base + " Create a structured weekly workout plan based on the user's context.";
  if (mode === 'diet') return base + " Analyze diet and give specific improvements, daily targets, and a sample day.";
  return base;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode: string = (body?.mode || 'qa').toLowerCase();
    const prompt: string = body?.prompt || '';
    const clientName: string = body?.clientName || '';
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: 'OPENAI_API_KEY missing on server' },
        { status: 500 }
      );
    }

    const system = buildSystemPrompt(mode) + (clientName ? ` The client's name is ${clientName}.` : '');

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt || 'Provide a helpful fitness response.' },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ ok: false, error: text || `OpenAI HTTP ${res.status}` }, { status: 500 });
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || '';

    return NextResponse.json({ ok: true, text, model });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Server error' }, { status: 500 });
  }
}
