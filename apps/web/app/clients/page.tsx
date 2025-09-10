// Clients page: list, search and add clients stored in Supabase.
"use client";
import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';

export default function Clients() {
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState('Hypertrophy');

  async function load() {
    let sel = supabase.from('clients').select('*').order('created_at', { ascending: false }).limit(50);
    if (query.trim()) sel = sel.ilike('full_name', `%${query}%`);
    const { data } = await sel;
    setRows(data || []);
  }

  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addClient() {
    if (!fullName.trim()) {
      alert('Name required');
      return;
    }
    await supabase.from('clients').insert({ full_name: fullName, email, goal });
    setFullName('');
    setEmail('');
    setGoal('Hypertrophy');
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Clients</h1>
      <div className="bg-slate-900 p-4 rounded-xl mb-4">
        <div className="text-lg font-semibold mb-2">New Client</div>
        <div className="grid md:grid-cols-4 gap-2">
          <input
            className="bg-slate-800 rounded px-3 py-2"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <input
            className="bg-slate-800 rounded px-3 py-2"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <select
            className="bg-slate-800 rounded px-3 py-2"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          >
            <option>Hypertrophy</option>
            <option>Strength</option>
            <option>Fat Loss</option>
          </select>
          <button onClick={addClient} className="bg-blue-600 rounded px-4 py-2 text-white">
            Add
          </button>
        </div>
      </div>
      <div className="flex gap-2 mb-3">
        <input
          className="bg-slate-900 rounded px-3 py-2 w-full"
          placeholder="Search name/email"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="bg-blue-600 rounded px-4 py-2 text-white" onClick={load}>
          Search
        </button>
      </div>
      <div className="bg-slate-900 rounded-xl p-2">
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">Goal</th>
              <th className="p-2">Created</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-800">
                <td className="p-2">{r.full_name}</td>
                <td className="p-2">{r.email || '—'}</td>
                <td className="p-2">{r.goal || '—'}</td>
                <td className="p-2">{new Date(r.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td className="p-3 text-slate-500" colSpan={4}>
                  No clients yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
