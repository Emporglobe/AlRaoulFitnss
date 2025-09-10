'use client';

import { useState } from 'react';

export default function AdjustPage() {
  const [result, setResult] = useState<any>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const res = await fetch('/api/tools/adjustPlan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    setResult(await res.json());
  }

  return (
    <section className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Adjust / Recovery</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        {['rec', 'sore', 'joint', 'sleep', 'nutrition', 'stress'].map(name => (
          <div key={name}>
            <label className="block text-sm capitalize">{name}</label>
            <input type="number" name={name} min="1" max="10" defaultValue={5} className="w-full rounded p-2 bg-zinc-800" />
          </div>
        ))}
        <button type="submit" className="col-span-2 mt-4 px-4 py-2 rounded bg-blue-600 hover:bg-blue-500">Compute Adjustments</button>
      </form>
      {result && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Result</h2>
          <pre className="bg-zinc-800 p-4 rounded overflow-auto text-xs">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </section>
  );
}