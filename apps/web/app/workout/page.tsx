'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCurrentClient } from '@/components/current-client';

type Exercise = { name: string; sets: number; reps: string; RPE: number };
type Day = { day: number; session: string; exercises: Exercise[] };
type Plan = { meta: any; days: Day[] };

export default function WorkoutBuilder(){
  const { current } = useCurrentClient();
  const [form, setForm] = useState({ level:'Beginner', goal:'Hypertrophy', equipment:'Full Gym', days:4, mins:60 });
  const [plan, setPlan] = useState<Plan|null>(null);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

  function update<K extends keyof typeof form>(k:K, v:any){ setForm(p=>({ ...p, [k]: v })); }

  async function generate(){
    setLoading(true);
    try {
      // Ai route din Coach (mode: 'workout'), fallback la mock dacă nu răspunde:
      try {
        const res = await fetch('/api/coach/analyze', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ mode:'workout', prompt: JSON.stringify(form) })
        });
        const j = await res.json();
        const parsed = (j && j.plan) ? j.plan : null;
        if (parsed?.days) {
          setPlan({ meta: { ...form, created: new Date().toISOString() }, days: parsed.days });
          return;
        }
      } catch {}
      // fallback mock
      setPlan({
        meta: { ...form, created: new Date().toISOString() },
        days: [
          { day:1, session:'Upper', exercises:[
            { name:'Barbell Bench Press', sets:4, reps:'6–12', RPE:7 },
            { name:'Lat Pulldown', sets:3, reps:'6–12', RPE:6.5 },
            { name:'Seated Row', sets:3, reps:'6–12', RPE:6.5 },
            { name:'DB Incline Press', sets:3, reps:'6–12', RPE:6 },
          ]},
          { day:2, session:'Lower', exercises:[
            { name:'Back Squat', sets:4, reps:'6–12', RPE:7 },
            { name:'Romanian Deadlift', sets:3, reps:'6–12', RPE:6.5 },
            { name:'Leg Press', sets:3, reps:'6–12', RPE:6.5 },
            { name:'Leg Curl', sets:3, reps:'6–12', RPE:6 },
          ]},
        ]
      });
    } finally { setLoading(false); }
  }

  async function assignToClient(){
    if (!current) return alert('Pick a current client (top-right).');
    if (!plan) return alert('Generate a plan first.');
    setAssigning(true);
    const title = `${plan.meta.level} ${plan.meta.goal} – ${plan.meta.equipment} – ${plan.meta.mins}min`;
    const summary = `Auto plan for ${current.full_name} (${new Date().toLocaleString()})`;
    const { error } = await supabase.from('programs').insert({
      client_id: current.id,
      title,
      summary,
      meta: plan.meta,
      days: plan.days
    });
    setAssigning(false);
    if (error) alert('DB error: '+error.message); else alert(`Assigned to ${current.full_name}`);
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Workout Builder</h1>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="space-y-1">
            <div className="text-sm text-slate-400">Fitness level</div>
            <select className="bg-slate-800 rounded px-3 py-2" value={form.level} onChange={e=>update('level', e.target.value)}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </label>
          <label className="space-y-1">
            <div className="text-sm text-slate-400">Primary goal</div>
            <select className="bg-slate-800 rounded px-3 py-2" value={form.goal} onChange={e=>update('goal', e.target.value)}>
              <option>Hypertrophy</option><option>Strength</option><option>Fat Loss</option><option>Endurance</option>
            </select>
          </label>
          <label className="space-y-1">
            <div className="text-sm text-slate-400">Equipment</div>
            <select className="bg-slate-800 rounded px-3 py-2" value={form.equipment} onChange={e=>update('equipment', e.target.value)}>
              <option>Full Gym</option><option>Home (Dumbbells)</option><option>No Equipment</option>
            </select>
          </label>
          <label className="space-y-1">
            <div className="text-sm text-slate-400">Days / week</div>
            <input type="number" className="bg-slate-800 rounded px-3 py-2" value={form.days} onChange={e=>update('days', Number(e.target.value)||1)} />
          </label>
          <label className="space-y-1">
            <div className="text-sm text-slate-400">Session length (min)</div>
            <input type="number" className="bg-slate-800 rounded px-3 py-2" value={form.mins} onChange={e=>update('mins', Number(e.target.value)||30)} />
          </label>
        </div>
        <button onClick={generate} disabled={loading} className="bg-blue-600 hover:bg-blue-500 rounded px-4 py-2">
          {loading ? 'Generating…' : 'Generate Plan'}
        </button>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-3">Plan Preview</h2>
        {!plan && <div className="text-slate-400">No plan yet.</div>}
        {plan && (
          <>
            {plan.days.map(d=>(
              <div key={d.day} className="mb-4">
                <div className="font-semibold">Day {d.day} – {d.session}</div>
                <ol className="list-decimal list-inside space-y-1">
                  {d.exercises.map((ex,i)=>(
                    <li key={i}>{ex.name} — {ex.sets} sets | {ex.reps} reps | RPE {ex.RPE}</li>
                  ))}
                </ol>
              </div>
            ))}
            <div className="mt-3 flex gap-2">
              <button onClick={assignToClient} disabled={assigning} className="bg-green-600 hover:bg-green-500 rounded px-4 py-2">
                {assigning ? 'Assigning…' : `Assign to ${current?.full_name || 'Current Client'}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
