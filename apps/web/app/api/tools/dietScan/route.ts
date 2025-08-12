import { NextRequest, NextResponse } from 'next/server';

const FOOD_TABLE: Record<string, any> = {
  salmon: { protein: 22, kcal: 208, vitD: 8, omega3: 2 },
  eggs: { protein: 13, kcal: 155, choline: 250 },
  spinach: { kcal: 23, magnesium: 79 },
  oats: { kcal: 389, fiber: 10 },
  yogurt: { kcal: 59, calcium: 110 },
  banana: { kcal: 89, potassium: 360 },
  chicken: { protein: 27, kcal: 165 },
  rice: { kcal: 130 },
  almond: { kcal: 575, magnesium: 268 },
  potato: { kcal: 77, potassium: 400 }
};

export async function POST(request: NextRequest) {
  const body = await request.json();
  const meals = typeof body.meals === 'string' ? body.meals.split(',') : [];
  const foods = meals.map((s: string) => s.trim().toLowerCase()).filter(Boolean);
  const sum: Record<string, number> = {};
  foods.forEach(x => {
    const key = Object.keys(FOOD_TABLE).find(k => x.includes(k));
    if (key) {
      const item = FOOD_TABLE[key];
      for (const k in item) {
        sum[k] = (sum[k] || 0) + item[k];
      }
    }
  });
  return NextResponse.json({ foods, summary: sum });
}