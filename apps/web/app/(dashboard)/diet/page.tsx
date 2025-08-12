'use client';

import { useState } from 'react';

export default function DietPage() {
  const [analysis, setAnalysis] = useState<any>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const res = await fetch('/api/tools/dietScan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    setAnalysis(await res.json());
  }

  return (
    <section className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Diet Analysis</h1>
      <form onSubmit={handleSubmit} className="space-y-2">
        <div>
          <label className="block text-sm">Diet type</label>
          <select name="diet" className="w-full rounded p-2 bg-zinc-800">
            <option value="Omnivore">Omnivore</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Keto">Keto</option>
          </select>
        </div>
        <div>
          <label className="block text-sm">Daily calories</label>
          <input type="number" name="kcal" defaultValue={2200} className="w-full rounded p-2 bg-zinc-800" />
        </div>
        <div>
          <label className="block text-sm">Meals (comma‑separated)</label>
          <textarea name="meals" rows={3} className="w-full rounded p-2 bg-zinc-800" placeholder="eggs, oats, chicken rice, greek yogurt, salmon, spinach"></textarea>
        </div>
        <button type="submit" className="mt-4 px-4 py-2 rounded bg-blue-600 hover:bg-blue-500">Analyze</button>
      </form>
      {analysis && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Micronutrient Summary</h2>
          <pre className="bg-zinc-800 p-4 rounded overflow-auto text-xs">{JSON.stringify(analysis, null, 2)}</pre>
        </div>
      )}
    </section>
  );
}