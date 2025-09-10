'use client';

import { useState } from 'react';

type Tab = 'general' | 'workout' | 'diet';

export default function PhDCoachWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('general');
  const [loading, setLoading] = useState(false);
  const [out, setOut] = useState('');
  const [err, setErr] = useState<string | null>(null);

  // general
  const [question, setQuestion] = useState('');

  // workout form
  const [level, setLevel] = useState('Beginner');
  const [goal, setGoal] = useState('Hypertrophy');
  const [equipment, setEquipment] = useState('Full Gym');
  const [days, setDays] = useState(4);
  const [mins, setMins] = useState(60);

  // diet form
  const [dietType, setDietType] = useState('Omnivore');
  const [cals, setCals] = useState('2200');
  const [foods, setFoods] = useState('eggs, oats, chicken rice, greek yogurt, salmon, spinach');

  async function run(intent: Tab) {
    try {
      setLoading(true);
      setErr(null);
      setOut('');

      const payload: any = { intent };
      if (intent === 'general') payload.question = question;
      if (intent === 'workout') payload.form = { level, goal, equipment, days, mins };
      if (intent === 'diet') payload.form = { type: dietType, cals, foods };

      const r = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Coach failed');
      setOut(j.text || '');
    } catch (e: any) {
      setErr(e.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  function downloadMarkdown() {
    if (!out.trim()) return;
    const t = `PhD_Coach_${tab}_${new Date().toISOString().slice(0, 10)}.md`;
    const blob = new Blob([out], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = t;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function printOut() {
    if (!out.trim()) return;
    const w = window.open('', '_blank', 'width=800,height=900');
    if (!w) return;
    w.document.write(
      `<pre style="white-space:pre-wrap;font-family:Inter,system-ui,Segoe UI,Arial">${out}</pre>`
    );
    w.document.close();
    w.print();
  }

  return (
    <>
      {/* launcher button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed right-4 bottom-4 z-50 bg-blue-600 hover:bg-blue-500 text-white rounded-full px-4 py-2 shadow-lg"
      >
        PhD Coach
      </button>

      {/* panel */}
      {open && (
        <div className="fixed right-4 bottom-16 z-50 w-[380px] max-h-[80vh] overflow-hidden rounded-2xl bg-slate-950 text-slate-100 border border-slate-800 shadow-xl">
          {/* header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <div className="font-semibold">PhD Coach — Fitness • Workout • Diet</div>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white">
              ✕
            </button>
          </div>

          {/* tabs */}
          <div className="flex gap-1 p-2 border-b border-slate-800">
            {(['general', 'workout', 'diet'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1 rounded ${
                  tab === t ? 'bg-slate-800 border border-slate-700' : 'hover:bg-slate-900'
                } text-sm`}
              >
                {t === 'general' ? 'Coach Q&A' : t === 'workout' ? 'Build Workout' : 'Analyze Diet'}
              </button>
            ))}
          </div>

          {/* body */}
          <div className="p-3 space-y-3 overflow-y-auto max-h-[60vh]">
            {tab === 'general' && (
              <>
                <textarea
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2"
                  rows={4}
                  placeholder="Ask anything: session planning, fatigue management, macros, etc."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <button
                  onClick={() => run('general')}
                  disabled={loading}
                  className="bg-blue-600 rounded px-3 py-2"
                >
                  {loading ? 'Thinking…' : 'Ask Coach'}
                </button>
              </>
            )}

            {tab === 'workout' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                  <select
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  >
                    <option>Hypertrophy</option>
                    <option>Strength</option>
                    <option>Fat Loss</option>
                  </select>
                  <select
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value)}
                  >
                    <option>Full Gym</option>
                    <option>Minimal</option>
                    <option>Home</option>
                  </select>
                  <input
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
                    type="number"
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value) || 4)}
                    placeholder="Days/week"
                  />
                  <input
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
                    type="number"
                    value={mins}
                    onChange={(e) => setMins(Number(e.target.value) || 60)}
                    placeholder="Minutes/session"
                  />
                </div>
                <button
                  onClick={() => run('workout')}
                  disabled={loading}
                  className="bg-blue-600 rounded px-3 py-2"
                >
                  {loading ? 'Building…' : 'Build Plan'}
                </button>
              </div>
            )}

            {tab === 'diet' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
                    value={dietType}
                    onChange={(e) => setDietType(e.target.value)}
                  >
                    <option>Omnivore</option>
                    <option>Vegetarian</option>
                    <option>Vegan</option>
                  </select>
                  <input
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
                    value={cals}
                    onChange={(e) => setCals(e.target.value)}
                    placeholder="Target kcal/day"
                  />
                </div>
                <textarea
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2"
                  rows={3}
                  value={foods}
                  onChange={(e) => setFoods(e.target.value)}
                  placeholder="Meals, comma-separated"
                />
                <button
                  onClick={() => run('diet')}
                  disabled={loading}
                  className="bg-blue-600 rounded px-3 py-2"
                >
                  {loading ? 'Analyzing…' : 'Analyze Diet'}
                </button>
              </div>
            )}

            {err && (
              <div className="bg-red-900/40 border border-red-700 rounded p-2 text-sm">{err}</div>
            )}
            {!!out && (
              <div className="bg-slate-900 border border-slate-800 rounded p-3">
                <div className="text-sm whitespace-pre-wrap">{out}</div>
                <div className="mt-2 flex gap-2">
                  <button onClick={downloadMarkdown} className="bg-slate-700 rounded px-3 py-1 text-sm">
                    Download .md
                  </button>
                  <button onClick={printOut} className="bg-slate-700 rounded px-3 py-1 text-sm">
                    Print
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* footer note */}
          <div className="px-3 py-2 border-t border-slate-800 text-[11px] text-slate-400">
            Trained on 232,625 evidence points (v3.27) · Use responsibly
          </div>
        </div>
      )}
    </>
  );
}
