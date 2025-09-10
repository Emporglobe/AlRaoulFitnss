'use client';

import { useState } from 'react';
import { useCurrentClient } from '@/components/current-client';
import { supabase } from '@/lib/supabase';

type Summary = { protein_g:number; kcal_est:number; fiber_g:number; choline_mg:number };

export default function DietAnalysisPage(){
  const { current } = useCurrentClient();
  const [dietType, setDietType] = useState('Omnivore');
  const [kcal, setKcal] = useState(2200);
  const [meals, setMeals] = useState('eggs, oats, chicken rice, greek yogurt, salmon, spinach');
  const [summary, setSummary] = useState<Summary|null>(null);
  const [advice, setAdvice] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function analyze(){
    setBusy(true);
    try {
      // Folosim AI route (mode: 'diet'); fallback la un calcul simplu
      try {
        const res = await fetch('/api/coach/analyze', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ mode:'diet', prompt: JSON.stringify({ dietType, kcal, meals }) })
        });
        const j = await res.json();
        if (j?.summary) {
          setSummary(j.summary);
          setAdvice(j.advice || []);
          return;
        }
      } catch {}
      // fallback simplu
      setSummary({ protein_g: 1.2*(kcal/100), kcal_est: kcal, fiber_g: 25, choline_mg: 400 });
      setAdvice([
        'Increase fiber to 25–35 g/day (add veggies, beans, oats).',
        'Aim for ~1.6–2.2 g/kg protein (adjust for your bodyweight).',
        'Add 1–2 servings of fruit/day.',
      ]);
    } finally { setBusy(false); }
  }

  async function saveAdvice(){
    if (!current) return alert('Pick a current client (top-right).');
    if (!summary) return alert('Analyze first.');
    const text = [
      `Diet analysis for ${current.full_name}`,
      `Protein: ${summary.protein_g} g, Calories: ${summary.kcal_est}, Fiber: ${summary.fiber_g} g, Choline: ${summary.choline_mg} mg`,
      advice.length ? `Advice:\n- ${advice.join('\n- ')}` : 'No advice'
    ].join('\n');
    const { error } = await supabase.from('coach_notes').insert({
      client_id: current.id,
      notes: text
    });
    if (error) alert('DB error: '+error.message); else alert('Saved to coach_notes');
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Diet Analysis</h1>

      <div className="grid sm:grid-cols-3 gap-3">
        <label className="space-y-1">
          <div className="text-sm text-slate-400">Diet type</div>
          <select className="bg-slate-800 rounded px-3 py-2" value={dietType} onChange={e=>setDietType(e.target.value)}>
            <option>Omnivore</option><option>Vegetarian</option><option>Vegan</option><option>Low-Carb</option>
          </select>
        </label>
        <label className="space-y-1">
          <div className="text-sm text-slate-400">Daily calories</div>
          <input type="number" className="bg-slate-800 rounded px-3 py-2" value={kcal} onChange={e=>setKcal(Number(e.target.value)||0)} />
        </label>
        <label className="space-y-1 sm:col-span-3">
          <div className="text-sm text-slate-400">Meals (comma-separated)</div>
          <input className="bg-slate-800 rounded px-3 py-2 w-full" value={meals} onChange={e=>setMeals(e.target.value)} />
        </label>
      </div>

      <div className="mt-3 flex gap-2">
        <button onClick={analyze} disabled={busy} className="bg-blue-600 hover:bg-blue-500 rounded px-4 py-2">
          {busy ? 'Analyzing…' : 'Analyze'}
        </button>
        <button onClick={saveAdvice} className="bg-green-600 hover:bg-green-500 rounded px-4 py-2">
          Save diet advice to {current?.full_name || 'Current Client'}
        </button>
      </div>

      {summary && (
        <div className="mt-4 grid sm:grid-cols-4 gap-3">
          <Stat label="Protein (g)" value={String(summary.protein_g)} />
          <Stat label="Calories" value={String(summary.kcal_est)} />
          <Stat label="Fiber (g)" value={String(summary.fiber_g)} />
          <Stat label="Choline (mg)" value={String(summary.choline_mg)} />
          <div className="sm:col-span-4 bg-slate-900 rounded p-3">
            <div className="font-semibold mb-1">Advice</div>
            <ul className="list-disc list-inside text-sm">
              {advice.map((a,i)=>(<li key={i}>{a}</li>))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({label, value}:{label:string; value:string}){
  return (
    <div className="bg-slate-900 rounded p-3">
      <div className="text-slate-400 text-xs">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}
