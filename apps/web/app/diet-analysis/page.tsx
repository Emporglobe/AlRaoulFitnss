'use client';
import { useState } from 'react';
import { useCurrentClient } from '@/components/CurrentClientProvider';
import { supabase } from '@/lib/supabase';

type Summary = {
  protein_g: number;
  kcal_est: number;
  fiber_g: number;
  choline_mg: number;
};

export default function DietAnalysisPage() {
  const { current } = useCurrentClient();

  const [type, setType] = useState<'Omnivore' | 'Vegan' | 'Vegetarian'>('Omnivore');
  const [cals, setCals] = useState('2200');
  const [foods, setFoods] = useState('eggs, oats, chicken rice, greek yogurt, salmon, spinach');

  const [summary, setSummary] = useState<Summary | null>(null);
  const [detectedFoods, setDetectedFoods] = useState<string[]>([]);
  const [advice, setAdvice] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function analyze() {
    try {
      setLoading(true);
      setError(null);
      setSummary(null);
      setAdvice([]);

      const res = await fetch('/api/tools/dietScan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, cals, foods }),
      });

      if (!res.ok) throw new Error('Diet scan failed');
      const data = await res.json();

      setDetectedFoods(data.foods || []);
      setSummary(data.summary || null);
      setAdvice(data.advice || []);
    } catch (e: any) {
      setError(e.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  async function saveAdvice(){
    if (!current) return alert('Pick a current client (top-right).');
    if (!summary) return alert('Analyze first.');
    const text = [
      `Diet analysis for ${current.full_name}`,
      `Protein: ${summary.protein_g} g, Calories: ${summary.kcal_est}, Fiber: ${summary.fiber_g} g, Choline: ${summary.choline_mg} mg`,
      advice.length ? `Advice:\n- ${advice.join('\n- ')}` : 'No advice'
    ].join('\n');
    const { error } = await supabase.from('coach_notes').insert({ client_id: current.id, notes: text });
    if (error) alert('Error: '+error.message); else alert('Saved to coach_notes');
  }

  return (
    <div className="p-6 max-w-6xl mx-auto text-slate-100">
      <h1 className="text-3xl font-bold mb-6">Diet Analysis</h1>

      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <div className="bg-slate-900 rounded-xl p-4">
          <div className="text-sm text-slate-400 mb-1">Diet type</div>
          <select
            className="w-full bg-slate-800 rounded px-3 py-2"
            value={type}
            onChange={(e) => setType(e.target.value as any)}
          >
            <option>Omnivore</option>
            <option>Vegetarian</option>
            <option>Vegan</option>
          </select>
        </div>

        <div className="bg-slate-900 rounded-xl p-4">
          <div className="text-sm text-slate-400 mb-1">Daily calories</div>
          <input
            className="w-full bg-slate-800 rounded px-3 py-2"
            value={cals}
            onChange={(e) => setCals(e.target.value)}
            inputMode="numeric"
          />
        </div>

        <div className="bg-slate-900 rounded-xl p-4 flex items-end">
          <button
            onClick={analyze}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded px-4 py-2 w-full"
          >
            {loading ? 'Analyzing…' : 'Analyze'}
          </button>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl p-4 mb-4">
        <div className="text-sm text-slate-400 mb-1">Meals (comma-separated)</div>
        <textarea
          className="w-full bg-slate-800 rounded px-3 py-2 h-28"
          value={foods}
          onChange={(e) => setFoods(e.target.value)}
        />
      </div>

      {error && (
        <div className="bg-red-900/40 border border-red-700 rounded-xl p-3 mb-4">
          {error}
        </div>
      )}

      {summary && (
        <>
          <div className="grid md:grid-cols-4 gap-4 mb-4">
            <div className="bg-slate-900 rounded-xl p-4">
              <div className="text-slate-400 text-sm mb-1">Protein</div>
              <div className="text-2xl font-semibold">{summary.protein_g} g</div>
            </div>
            <div className="bg-slate-900 rounded-xl p-4">
              <div className="text-slate-400 text-sm mb-1">Calories (est.)</div>
              <div className="text-2xl font-semibold">{summary.kcal_est}</div>
            </div>
            <div className="bg-slate-900 rounded-xl p-4">
              <div className="text-slate-400 text-sm mb-1">Fiber</div>
              <div className="text-2xl font-semibold">{summary.fiber_g} g</div>
            </div>
            <div className="bg-slate-900 rounded-xl p-4">
              <div className="text-slate-400 text-sm mb-1">Choline</div>
              <div className="text-2xl font-semibold">{summary.choline_mg} mg</div>
            </div>
          </div>

          {!!detectedFoods.length && (
            <div className="bg-slate-900 rounded-xl p-4 mb-4">
              <div className="text-lg font-semibold mb-2">Foods detected</div>
              <div className="flex flex-wrap gap-2">
                {detectedFoods.map((f) => (
                  <span key={f} className="px-2 py-1 rounded bg-slate-800 text-sm">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {!!advice.length && (
            <div className="bg-slate-900 rounded-xl p-4">
              <div className="text-lg font-semibold mb-2">Advice</div>
              <ul className="list-disc list-inside text-slate-300">
                {advice.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
              <div className="mt-3">
                <button onClick={saveAdvice} className="bg-green-600 rounded px-3 py-2">
                  Save diet advice to {current?.full_name || 'Current Client'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
