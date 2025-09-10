// API route to generate a workout plan based on user input.
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function upperDay() {
  return [
    { name: 'Barbell Bench Press', sets: 4, reps: '6–12', RPE: 7.0 },
    { name: 'Lat Pulldown', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'Seated Row', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'DB Incline Press', sets: 3, reps: '6–12', RPE: 6.0 },
  ];
}

function lowerDay() {
  return [
    { name: 'Back Squat', sets: 4, reps: '6–12', RPE: 7.0 },
    { name: 'Romanian Deadlift', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'Leg Press', sets: 3, reps: '6–12', RPE: 6.5 },
    { name: 'Leg Curl', sets: 3, reps: '6–12', RPE: 6.0 },
  ];
}

export async function POST(req: NextRequest) {
  const { level, goal, equipment, days, mins } = await req.json();
  const n = Math.min(Math.max(Number(days) || 3, 1), 7);
  // Determine session builder based on goal
  const sessionFor = (i: number) => {
    if (goal === 'Hypertrophy') {
      return i % 2 === 0
        ? { session: 'Upper', exercises: upperDay() }
        : { session: 'Lower', exercises: lowerDay() };
    }
    // fallback: full body routine
    return {
      session: 'Full Body',
      exercises: [
        { name: 'Goblet Squat', sets: 3, reps: '8–12', RPE: 7.0 },
        { name: 'Push-Up', sets: 3, reps: '12–20', RPE: 8.0 },
        { name: 'Row', sets: 3, reps: '10–15', RPE: 7.0 },
        { name: 'Plank', sets: 3, reps: '30–45s', RPE: 6.0 },
      ],
    };
  };

  const daysArr = Array.from({ length: n }, (_, i) => {
    const s = sessionFor(i);
    return { day: i + 1, session: s.session, exercises: s.exercises };
  });

  return NextResponse.json({
    meta: { level, goal, equipment, mins, created: new Date().toISOString() },
    days: daysArr,
  });
}
