import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    weight: [
      { day: -29, kg: 80 },
      { day: -15, kg: 79.5 },
      { day: 0, kg: 79 }
    ],
    volume: [
      { week: 'W-3', tonnage: 42000 },
      { week: 'W-2', tonnage: 45100 },
      { week: 'W-1', tonnage: 46800 },
      { week: 'W0', tonnage: 49250 }
    ],
    prs: [
      { lift: 'Squat', value: '150 kg' },
      { lift: 'Bench', value: '110 kg' },
      { lift: 'Deadlift', value: '190 kg' }
    ]
  });
}