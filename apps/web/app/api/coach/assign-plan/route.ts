// apps/web/app/api/coach/assign-plan/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

function upperDay(): any[] {
  return [
    { name: 'Barbell Bench Press', sets: 4, reps: '6–12', RPE: 7.0 },
    { name: 'Lat Pulldown', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'Seated Row', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'DB Incline Press', sets: 3, reps: '6–12', RPE: 6.0 },
  ];
}
function lowerDay(): any[] {
  return [
    { name: 'Back Squat', sets: 4, reps: '6–12', RPE: 7.0 },
    { name: 'Romanian Deadlift', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'Leg Press', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'Leg Curl', sets: 3, reps: '6–12', RPE: 6.0 },
  ];
}

function buildPlan(form: { level?: string; goal?: string; equipment?: string; days?: number; mins?: number }) {
  const level = form.level || 'Beginner';
  const goal = form.goal || 'Hypertrophy';
  const equipment = form.equipment || 'Full Gym';
  const days = Math.min(Math.max(Number(form.days) || 4, 1), 7);
  const mins = Number(form.mins) || 60;

  const sessions =
    goal === 'Hypertrophy'
      ? (i: number) => (i % 2 === 0 ? { session: 'Upper', exercises: upperDay() } : { session: 'Lower', exercises: lowerDay() })
      : (i: number) => ({
          session: 'Full Body',
          exercises: [
            { name: 'Goblet Squat', sets: 3, reps: '8–12', RPE: 7.0 },
            { name: 'Push-Up', sets: 3, reps: '12–20', RPE: 8.0 },
            { name: 'Row', sets: 3, reps: '10–15', RPE: 7.0 },
            { name: 'Plank', sets: 3, reps: '30–45s', RPE: 6.0 },
          ],
        });

  const daysArr = Array.from({ length: days }, (_, i) => {
    const s = sessions(i);
    return { day: i + 1, session: s.session, exercises: s.exercises };
    });

  return {
    meta: { level, goal, equipment, mins, created: new Date().toISOString() },
    days: daysArr,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { client_id, form } = await req.json();
    if (!client_id) return NextResponse.json({ ok: false, error: 'client_id missing' }, { status: 400 });

    const plan = buildPlan(form || {});
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

    const { error } = await supabase.from('programs').insert({
      client_id,
      meta: plan.meta,
      days: plan.days,
    });

    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, program: plan });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'assign failed' }, { status: 500 });
  }
}
