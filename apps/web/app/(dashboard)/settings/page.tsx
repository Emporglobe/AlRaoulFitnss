'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [message, setMessage] = useState('');

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch('/api/tools/saveSettings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) setMessage('Saved!');
  }

  return (
    <section className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Client Settings</h1>
      <form onSubmit={handleSave} className="grid grid-cols-2 gap-4 max-w-xl">
        {['first', 'last', 'age', 'heightCm', 'weightKg'].map(name => (
          <div key={name}>
            <label className="block text-sm capitalize">{name}</label>
            <input type={name.includes('age') ? 'number' : 'text'} name={name} className="w-full rounded p-2 bg-zinc-800" />
          </div>
        ))}
        <button type="submit" className="col-span-2 mt-4 px-4 py-2 rounded bg-blue-600 hover:bg-blue-500">Save</button>
      </form>
      {message && <p className="text-green-400">{message}</p>}
    </section>
  );
}