// apps/web/app/api/coach/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type CoachPayload = {
  intent: 'general' | 'workout' | 'diet';
  question?: string;
  form?: {
    // workout
    level?: string; goal?: string; equipment?: string; days?: number; mins?: number;
    // diet
    type?: string; cals?: number | string; foods?: string;
  };
  context?: {
    client?: { full_name?: string; goal?: string };
    sessions?: Array<{ date: string; rpe?: number; notes?: string }>;
    checkins?: Array<{ date: string; weight_kg?: number; notes?: string }>;
    program?: any;
  };
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CoachPayload;
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const apiKey = process.env.OPENAI_API_KEY!;
    if (!apiKey) return NextResponse.json({ ok:false, error:'OPENAI_API_KEY missing' }, { status: 500 });

    const sysBase = `You are "PhD Coach" (Newgen PhD). Be concise, practical, and specific. Use bullet points and short paragraphs.
Do NOT output JSON. Always write for a fitness client or coach audience.`;

    let userContext = '';
    if (body.intent === 'general') {
      userContext = `
[Task] Answer the user's coaching question with clear, step-by-step, evidence-aware guidance.
[Question] ${body.question || ''}

[Client Context]
${JSON.stringify(body.context || {}, null, 2)}
`;
    } else if (body.intent === 'workout') {
      const f = body.form || {};
      userContext = `
[Task] Build a weekly training plan with sessions and exercises. Keep it readable.
Level: ${f.level || 'Beginner'}
Goal: ${f.goal || 'Hypertrophy'}
Equipment: ${f.equipment || 'Full Gym'}
Days/Week: ${f.days || 4}
Session Length: ${f.mins || 60} minutes

Format:
- "Plan Summary" (1–2 lines)
- For each day: "Day X – Focus" then 6–10 bullet exercises with sets/reps/RPE
- "Coaching Notes" (3–5 bullets)
`;
    } else if (body.intent === 'diet') {
      const f = body.form || {};
      userContext = `
[Task] Analyze the diet and give concise nutrition guidance.
Diet Type: ${f.type || 'Omnivore'}
Target Calories: ${f.cals || 2200}
Meals (comma-separated): ${f.foods || ''}

Format:
- "Macro Overview" (protein/carbs/fat rough targets)
- "Priority Fixes" (3–5 bullets)
- "Meal Tweaks" (3–6 bullets)
- "Hydration & Recovery" (2–3 bullets)
`;
    } else {
      return NextResponse.json({ ok:false, error:'Unknown intent' }, { status: 400 });
    }

    const messages = [
      { role: 'system', content: sysBase },
      { role: 'user', content: userContext }
    ];

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type':'application/json', 'Authorization':`Bearer ${apiKey}` },
      body: JSON.stringify({ model, temperature: 0.4, messages })
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ ok:false, error: text }, { status: 500 });
    }
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || 'No output';
    return NextResponse.json({ ok:true, text });
  } catch (e: any) {
    return NextResponse.json({ ok:false, error: e?.message || 'Coach chat failed' }, { status: 500 });
  }
}
