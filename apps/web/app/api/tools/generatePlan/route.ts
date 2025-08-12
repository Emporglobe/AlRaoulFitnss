import { NextRequest, NextResponse } from 'next/server';

interface PlanParams {
  level: string;
  goal: string;
  equipment: string;
  days: string;
  mins: string;
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as PlanParams;
  const days = Number(body.days);
  const minutes = Number(body.mins);
  // TODO: implement your full S3N algorithm here.  This is a simple placeholder.
  const plan = {
    meta: {
      level: body.level,
      goal: body.goal,
      equipment: body.equipment,
      mins: minutes,
      created: new Date().toISOString()
    },
    days: Array.from({ length: days }, (_, i) => ({
      day: `Day ${i + 1}`,
      blocks: [
        { name: 'Compound Movement', sets: 4, reps: '6–12', rpe: 7.5 },
        { name: 'Accessory 1', sets: 3, reps: '10–15', rpe: 7.0 },
        { name: 'Accessory 2', sets: 3, reps: '10–15', rpe: 6.5 }
      ]
    }))
  };
  return NextResponse.json(plan);
}