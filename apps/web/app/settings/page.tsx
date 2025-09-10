// apps/web/app/settings/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type ClientRow = { id: string; full_name: string; email?: string | null; goal?: string | null };

export default function SettingsPage() {
  // Coach identity (stored locally for now)
  const [coachName, setCoachName] = useState('');
  // Current client (stored locally, used across app)
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [currentClientId, setCurrentClientId] = useState<string>('');
  const [currentClientName, setCurrentClientName] = useState<string>('');
  // Stripe
  const [stripeBusy, setStripeBusy] = useState(false);
  // Diagnostics
  const [diag, setDiag] = useState<{
    supabaseUrl?: string;
    anonSet?: boolean;
    stripeSet?: boolean;
    stripePrice?: string;
    siteUrl?: string;
    openaiSet?: boolean;
  }>({});

  // Load local settings + clients
  useEffect(() => {
    // read from localStorage
    try {
      const n = localStorage.getItem('coachName') || '';
      setCoachName(n);
      const cid = localStorage.getItem('currentClientId') || '';
      const cname = localStorage.getItem('currentClientName') || '';
      setCurrentClientId(cid);
      setCurrentClientName(cname);
    } catch {}

    // diagnostics (client can read NEXT_PUBLIC_* only)
    setDiag({
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      anonSet: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      stripeSet: !!process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO && !!process.env.NEXT_PUBLIC_SITE_URL,
      stripePrice: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
      openaiSet: !!process.env.NEXT_PUBLIC_OPENAI_SET || !!process.env.OPENAI_API_KEY, // best-effort
    });

    // load clients
    (async () => {
      const { data } = await supabase
        .from('clients')
        .select('id, full_name, email, goal')
        .order('full_name', { ascending: true })
        .limit(500);
      setClients(data || []);
    })();
  }, []);

  function saveCoachName() {
    try {
      localStorage.setItem('coachName', coachName);
      alert('Saved coach name.');
    } catch {
      alert('Could not save name to this browser.');
    }
  }

  function onPickClient(id: string) {
    setCurrentClientId(id);
    const row = clients.find(c => c.id === id);
    const name = row?.full_name || '';
    setCurrentClientName(name);
    try {
      localStorage.setItem('currentClientId', id);
      localStorage.setItem('currentClientName', name);
      // notify other tabs/components (optional)
      window.dispatchEvent(new StorageEvent('storage', { key: 'currentClientName', newValue: name }));
    } catch {}
  }

  function jumpToClientProgram() {
    if (!currentClientId) return alert('Pick a client first.');
    window.location.href = `/clients/${currentClientId}`;
  }

  // ✅ Robust Stripe checkout (no more "Unexpected end of JSON input")
  async function goProCheckout() {
    try {
      setStripeBusy(true);
      const res = await fetch('/api/stripe/checkout', { method: 'POST' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const text = await res.text();
        alert('Stripe error: ' + text);
        return;
      }
      const data = contentType.includes('application/json')
        ? await res.json()
        : { url: await res.text() };

      if (!data?.url) { alert('No checkout URL returned'); return; }
      window.location.href = data.url; // redirect to Stripe
    } catch (e: any) {
      alert(e?.message || 'Stripe failed. Check env vars.');
    } finally {
      setStripeBusy(false);
    }
  }

  function clearLocal() {
    try {
      localStorage.removeItem('coachName');
      localStorage.removeItem('currentClientId');
      localStorage.removeItem('currentClientName');
      setCoachName('');
      setCurrentClientId('');
      setCurrentClientName('');
      alert('Local settings cleared.');
    } catch {}
  }

  function openPoe() {
    window.open('https://poe.com', '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      {/* Identity */}
      <section className="bg-slate-900 p-4 rounded-xl">
        <div className="text-lg font-semibold mb-2">Identity</div>
        <div className="grid md:grid-cols-3 gap-3">
          <input
            className="bg-slate-800 rounded px-3 py-2"
            placeholder="Coach display name"
            value={coachName}
            onChange={(e) => setCoachName(e.target.value)}
          />
          <button onClick={saveCoachName} className="bg-slate-700 rounded px-3 py-2">Save Name</button>
          <div className="text-slate-400 text-sm self-center">
            Shown in the UI and used in printed/exported notes.
          </div>
        </div>
      </section>

      {/* Current Client */}
      <section className="bg-slate-900 p-4 rounded-xl">
        <div className="text-lg font-semibold mb-2">Current Client (session context)</div>
        <div className="grid md:grid-cols-3 gap-3">
          <select
            className="bg-slate-800 rounded px-3 py-2"
            value={currentClientId}
            onChange={(e) => onPickClient(e.target.value)}
          >
            <option value="">— Pick client —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.full_name}</option>
            ))}
          </select>

          <button onClick={jumpToClientProgram} className="bg-slate-700 rounded px-3 py-2">
            Open Program / Export / Print
          </button>

          <div className="text-slate-400 text-sm self-center">
            Current: <span className="font-semibold">{currentClientName || 'None'}</span>
          </div>
        </div>
      </section>

      {/* Billing / Stripe */}
      <section className="bg-slate-900 p-4 rounded-xl">
        <div className="text-lg font-semibold mb-2">Billing</div>
        <div className="grid md:grid-cols-3 gap-3">
          <button onClick={goProCheckout} disabled={stripeBusy} className="bg-green-600 hover:bg-green-500 rounded px-3 py-2">
            {stripeBusy ? 'Opening Stripe…' : 'Upgrade to Pro'}
          </button>
          <div className="text-slate-400 text-sm md:col-span-2 self-center">
            Test mode: use card <b>4242 4242 4242 4242</b>, any future expiry, any CVC, any postal code.
          </div>
        </div>

        {/* Small env checker box for Stripe */}
        <div className="mt-4 grid md:grid-cols-3 gap-3 text-sm">
          <div className="bg-slate-800 rounded p-3">
            <div className="text-slate-400">Site URL</div>
            <div className="break-all">{diag.siteUrl || '—'}</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-slate-400">Stripe Price ID</div>
            <div className="break-all">{diag.stripePrice || '—'}</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-slate-400">Ready?</div>
            <div>{diag.stripeSet ? 'YES' : 'NO'}</div>
          </div>
        </div>
      </section>

      {/* External tools */}
      <section className="bg-slate-900 p-4 rounded-xl">
        <div className="text-lg font-semibold mb-2">External Tools</div>
        <div className="flex gap-3">
          <button onClick={openPoe} className="bg-slate-700 rounded px-3 py-2">Open Poe.com</button>
        </div>
        <div className="text-slate-400 text-sm mt-2">
          Useful for quick ad-hoc analysis while we keep building the in-app Coach.
        </div>
      </section>

      {/* Diagnostics */}
      <section className="bg-slate-900 p-4 rounded-xl">
        <div className="text-lg font-semibold mb-2">Diagnostics</div>
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          <div className="bg-slate-800 rounded p-3">
            <div className="text-slate-400">Supabase URL</div>
            <div className="break-all">{diag.supabaseUrl || '—'}</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-slate-400">Supabase Anon</div>
            <div>{diag.anonSet ? 'SET' : 'NOT SET'}</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-slate-400">OpenAI</div>
            <div>{diag.openaiSet ? 'SET' : 'NOT SET (server only)'}</div>
          </div>
        </div>
        <div className="mt-3">
          <button onClick={clearLocal} className="bg-red-700 rounded px-3 py-2">Clear Local Settings</button>
        </div>
      </section>
    </div>
  );
}
