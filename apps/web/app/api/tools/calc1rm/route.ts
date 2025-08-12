import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const weight = Number(body.weight);
  const reps = Number(body.reps);
  // Newgen formula (Epley+Brzycki blend)
  const oneRM = weight * (36 / (37 - reps));
  return NextResponse.json({ oneRM });
}