// apps/web/app/api/tools/dietScan/route.ts
import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

const DB: Record<string,{protein:number,fiber:number,choline:number,kcal:number}> = {
  eggs:{protein:12,fiber:0,choline:300,kcal:155},
  oats:{protein:6,fiber:4,choline:18,kcal:150},
  chicken:{protein:27,fiber:0,choline:72,kcal:180},
  'chicken rice':{protein:30,fiber:1,choline:80,kcal:350},
  'greek yogurt':{protein:17,fiber:0,choline:15,kcal:120},
  salmon:{protein:22,fiber:0,choline:90,kcal:206},
  spinach:{protein:3,fiber:2,choline:23,kcal:30},
  rice:{protein:4,fiber:0,kcal:200,choline:2},
  beans:{protein:8,fiber:7,kcal:150,choline:40},
  banana:{protein:1,fiber:3,kcal:105,choline:10},
};

export async function POST(req: NextRequest){
  const { type, cals, foods } = await req.json();
  const items = String(foods||'').toLowerCase().split(/[,\n]/).map(s=>s.trim()).filter(Boolean);

  let protein=0,fiber=0,choline=0,kcal=0;
  const found: string[] = [];
  for (const it of items) {
    const key = Object.keys(DB).find(k=>it.includes(k));
    if (key) { found.push(key); const f=DB[key]; protein+=f.protein; fiber+=f.fiber; choline+=f.choline; kcal+=f.kcal; }
  }

  const advice: string[] = [];
  if (fiber < 25) advice.push('Increase fiber to 25–35 g/day (add veggies, beans, oats).');
  if (protein < 1.6 * 70) advice.push('Aim for ~1.6–2.2 g/kg protein (adjust for your bodyweight).');
  if (!items.some(i=>/fruit|banana|berries|apple/.test(i))) advice.push('Add 1–2 servings of fruit/day.');
  if (type === 'Vegan' && choline < 300) advice.push('Vegan choline sources: soy, quinoa, broccoli.');

  return NextResponse.json({
    ok: true,
    foods: found.length ? found : items,
    summary: { protein_g: Math.round(protein), kcal_est: Math.round(kcal || Number(cals) || 0), fiber_g: Math.round(fiber), choline_mg: Math.round(choline) },
    advice
  });
}
