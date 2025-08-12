'use client';

import { useState } from 'react';

export default function WorkoutPage() {
  const [plan, setPlan] = useState<any>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const res = await fetch('/api/tools/generatePlan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    setPlan(await res.json());
  }

  return (
    <section className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Workout Builder</h1>
      <form onSubmit={handleSubmit} className="space-y-2">
        <div>
          <label className="block text-sm">Fitness level</label>
          <select name="level" className="w-full rounded p-2 bg-zinc-800">
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
        <div>
          <label className="block text-sm">Goal</label>
          <select name="goal" className="w-full rounded p-2 bg-zinc-800">
            <option value="Hypertrophy">Hypertrophy</option>
            <option value="Strength">Strength</option>
            <option value="Fat Loss">Fat Loss</option>
            <option value="Endurance">Endurance</option>
          </select>
        </div>
        <div>
          <label className="block text-sm">Equipment</label>
          <select name="equipment" className="w-full rounded p-2 bg-zinc-800">
            <option value="Full Gym">Full Gym</option>
            <option value="Dumbbells + Bench">Dumbbells + Bench</option>
            <option value="Resistance Bands">Resistance Bands</option>
            <option value="Bodyweight">Bodyweight</option>
          </select>
        </div>
        <div>
          <label className="block text-sm">Days per week</label>
          <input type="number" name="days" min="2" max="6" defaultValue={4} className="w-full rounded p-2 bg-zinc-800" />
        </div>
        <div>
          <label className="block text-sm">Session length (minutes)</label>
          <input type="number" name="mins" min="30" max="120" defaultValue={60} className="w-full rounded p-2 bg-zinc-800" />
        </div>
        <button type="submit" className="mt-4 px-4 py-2 rounded bg-blue-600 hover:bg-blue-500">Generate Plan</button>
      </form>
      {plan && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Generated Plan</h2>
          <pre className="bg-zinc-800 p-4 rounded overflow-auto text-xs">{JSON.stringify(plan, null, 2)}</pre>
        </div>
      )}
    </section>
  );
}