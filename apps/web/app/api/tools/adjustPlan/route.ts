import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const rec = Number(body.rec);
  const sore = Number(body.sore);
  const joint = Number(body.joint);
  const sleep = Number(body.sleep);
  const nutrition = Number(body.nutrition);
  const stress = Number(body.stress);
  let volAdj = 0;
  let intAdj = 0;
  const notes: string[] = [];
  if (rec >= 7 && sleep >= 7 && stress <= 4) {
    volAdj += 10;
    notes.push('Good recovery → +10% volume');
  }
  if (rec <= 3 || joint >= 7) {
    volAdj -= 25;
    intAdj -= 5;
    notes.push('Poor recovery/joint pain → -25% volume, -5% intensity');
  }
  if (sore >= 7) {
    volAdj -= 20;
    notes.push('High soreness → reduce volume 20%');
  }
  if (nutrition <= 4) {
    notes.push('Improve nutrition quality this week');
  }
  if (stress >= 7) {
    intAdj -= 3;
    notes.push('High stress → -3% intensity');
  }
  return NextResponse.json({
    volumeAdjustment: volAdj,
    intensityAdjustment: intAdj,
    notes
  });
}