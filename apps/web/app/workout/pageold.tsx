'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCurrentClient } from '@/components/CurrentClientProvider';

type Exercise = { name: string; sets: number; reps: string; RPE?: number };
type Day = { day: number; session: string; exercises: Exercise[] };
type Plan = { meta: any; days: Day[] };

function localPlan(level: string, goal: string, equipment: string, days: number, mins: number): Plan {
  const template: Day[] = [
    { day: 1, session: 'Upper', exercises: [
      { name: 'Barbell Bench Press', sets: 4, reps: '6–12', RPE: 7 },
      { name: 'Lat Pulldown', sets: 3, reps: '6–12', RPE: 6.5 },
      { name: 'Seated Row', sets: 3, reps: '6–12', RPE: 6.5 },
      { name: 'DB Incline Press', sets: 3, reps: '6–12', RPE: 6 }
    ]},
    { day: 2, session: 'Lower', exercises: [
      { name: 'Back Squat', sets: 4, reps: '6–12', RPE: 7 },
      { name: 'Romanian Deadlift', sets: 3, reps: '6–12', RPE: 6.5 },
      { name: 'Leg Press', sets: 3, reps: '8–12', RPE: 6.5 },
      { name: 'Leg Curl', sets: 3, reps: '8–12', RPE: 6 }
    ]},
    { day: 3, session: 'Upper', exercises: [
      { name: 'Overhead Press', sets: 4, reps: '6–12', RPE: 7 },
      { name: 'Pull-Up / Assisted', sets: 3, reps: '6–12', RPE: 6.5 },
      { name: 'Cable Row', sets: 3, reps: '6–12', RPE: 6.5 }
    ]},
    { day: 4, session: 'Lower', exercises: [
      { name: 'Front Squat', sets: 4, reps: '6–12', RPE: 7 },
      { name: 'RDL', sets: 3, reps: '8–12', RPE: 6.5 },
      { name: 'Leg Extension', sets: 3, reps: '10–15', RPE: 6.5 }
    ]},
  ];
  return {
    meta: { level, goal, equipment, mins, created: new Date().toISOString() },
    days: template.slice(0, Math.max(2, Math.min(4, days)))
  };
}

function toMarkdown(plan: Plan) {
  const m = plan.meta || {};
  let md = `# Program\n\n- Level: ${m.level||'-'}\n- Goal: ${m.goal||'-'}\n- Equipment: ${m.equipment||'-'}\n- Session length: ${m.mins||'-'} min\n- Created: ${m.created}\n\n`;
  md += plan.days.map(d => {
    const ex = d.exercises.map(e=>`- ${e.name} — ${e.sets} sets × ${e.reps}${e.RPE ? ` | RPE ${e.RPE}`:''}`).join('\n');
    return `## Day ${d.day} — ${d.session}\n${ex}\n`;
  }).join('\n');
  return md;
}

export default function WorkoutBuilder() {
  const { current } = useCurrentClient();
  const [form, setForm] = useState({ level:'Beginner', goal:'Hypertrophy', equipment:'Full Gym', days:4, mins:60 });
  const [plan, setPlan] = useState<Plan|null>(null);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      // Try calling your server tool first (if you have it), else fallback to local
      const res = await fetch('/api/tools/generatePlan',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form) });
      if (res.ok) {
        const p = await res.json();
        setPlan(p);
      } else {
        setPlan(localPlan(form.level, form.goal, form.equipment, form.days, form.mins));
      }
    } catch {
      setPlan(localPlan(form.level, form.goal, form.equipment, form.days, form.mins));
    } finally {
      setLoading(false);
    }
  }

  async function assignToClient(){
    if (!current) return alert('Pick a current client (top-right).');
    if (!plan) return alert('Generate a plan first.');
    setAssigning(true);
    const title = `${plan.meta.goal || 'Program'} • ${plan.meta.level || ''}`.trim();
    const { error } = await supabase.from('programs').insert({
      client_id: current.id,
      title,
      description: null,
      meta: plan.meta,
      days: plan.days
    });
    setAssigning(false);
    if (error) alert('Error: '+error.message); else alert(`Assigned to ${current.full_name}`);
  }

  function printInPage() {
    if (!plan) return;
    const md = toMarkdown(plan);
    const original = document.body.innerHTML;
    const safe = md.replaceAll('<','&lt;').replaceAll('>','&gt;');
    const html = `<pre style="font-family: ui-monospace, Menlo, monospace; white-space: pre-wrap; line-height:1.5; padding:24px">${safe}</pre>`;
    document.body.innerHTML = html;
    window.print();
    document.body.innerHTML = original;
    window.location.reload();
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <h2 className="text-xl font-semibold">Workout Builder</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <label className="text-sm">
            <div className="text-slate-400 mb-1">Fitness level</div>
            <select className="bg-slate-800 rounded px-3 py-2 w-full" value={form.level} onChange={e=>setForm({...form, level:e.target.value})}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </label>
          <label className="text-sm">
            <div className="text-slate-400 mb-1">Primary goal</div>
            <select className="bg-slate-800 rounded px-3 py-2 w-full" value={form.goal} onChange={e=>setForm({...form, goal:e.target.value})}>
              <option>Hypertrophy</option><option>Strength</option><option>Fat Loss</option><option>Endurance</option>
            </select>
          </label>
          <label className="text-sm">
            <div className="text-slate-400 mb-1">Equipment</div>
            <select className="bg-slate-800 rounded px-3 py-2 w-full" value={form.equipment} onChange={e=>setForm({...form, equipment:e.target.value})}>
              <option>Full Gym</option><option>Minimal</option><option>Home</option>
            </select>
          </label>
          <label className="text-sm">
            <div className="text-slate-400 mb-1">Days / week</div>
            <input className="bg-slate-800 rounded px-3 py-2 w-full" type="number" min={2} max={6}
              value={form.days} onChange={e=>setForm({...form, days: Number(e.target.value) || 4})}/>
          </label>
          <label className="text-sm">
            <div className="text-slate-400 mb-1">Session length (min)</div>
            <input className="bg-slate-800 rounded px-3 py-2 w-full" type="number" min={30} max={120}
              value={form.mins} onChange={e=>setForm({...form, mins: Number(e.target.value) || 60})}/>
          </label>
        </div>
        <button onClick={generate} disabled={loading} className="bg-blue-600 hover:bg-blue-500 rounded px-4 py-2">
          {loading ? 'Generating…' : 'Generate Plan'}
        </button>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Plan Preview</h2>
        {!plan && <div className="text-slate-400">No plan yet. Fill the form and click Generate.</div>}
        {plan && (
          <>
            <pre className="bg-slate-900 border border-slate-800 rounded p-3 text-sm whitespace-pre-wrap leading-6">
{toMarkdown(plan)}
            </pre>
            <div className="mt-4 flex gap-2">
              <button onClick={assignToClient} disabled={assigning} className="bg-green-600 hover:bg-green-500 rounded px-4 py-2">
                {assigning ? 'Assigning…' : `Assign to ${current?.full_name || 'Current Client'}`}
              </button>
              <button onClick={printInPage} className="bg-slate-700 rounded px-3 py-2">Print</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
