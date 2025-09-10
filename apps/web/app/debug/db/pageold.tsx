'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCurrentClient } from '@/components/CurrentClientProvider';

type Client = { id:string; full_name:string; email:string|null; goal:string|null; created_at:string };
type Program = { id:string; title:string|null; created_at:string; meta:any; days:any[] };
type Session = { id:string; date:string; rpe:number|null; notes:string|null; created_at:string; type?:string|null };
type Checkin = { id:string; date:string; weight_kg:number|null; notes:string|null; created_at:string; rpe?:number|null; pain?:number|null; pain_scale?:number|null };
type Note = { id:string; created_at:string; notes:string };

export default function DebugDB() {
  const { current } = useCurrentClient();
  const [clients, setClients] = useState<Client[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: c } = await supabase.from('clients').select('*').order('created_at', { ascending: false }).limit(50);
      setClients(c || []);
    })();
  }, []);

  useEffect(() => {
    if (!current?.id) { setPrograms([]); setSessions([]); setCheckins([]); setNotes([]); return; }
    (async () => {
      const { data: p } = await supabase
        .from('programs').select('id,title,created_at,meta,days')
        .eq('client_id', current.id).order('created_at', { ascending: false }).limit(10);
      setPrograms(p || []);
      const { data: s } = await supabase
        .from('sessions').select('*')
        .eq('client_id', current.id).order('date', { ascending: false }).limit(20);
      setSessions(s || []);
      const { data: ch } = await supabase
        .from('checkins').select('*')
        .eq('client_id', current.id).order('date', { ascending: false }).limit(20);
      setCheckins(ch || []);
      const { data: n } = await supabase
        .from('coach_notes').select('*')
        .eq('client_id', current.id).order('created_at', { ascending: false }).limit(10);
      setNotes(n || []);
    })();
  }, [current?.id]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">DB Debug</h1>
        <div className="text-sm text-slate-400">Current client: <b>{current?.full_name || 'None'}</b></div>
      </div>

      {/* Clients table */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="font-semibold mb-2">Clients (latest 50)</div>
        <div className="overflow-x-auto">
          <table className="text-sm w-full">
            <thead className="text-slate-400">
              <tr>
                <th className="text-left pr-4 py-1">Name</th>
                <th className="text-left pr-4 py-1">Email</th>
                <th className="text-left pr-4 py-1">Goal</th>
                <th className="text-left pr-4 py-1">Created</th>
              </tr>
            </thead>
            <tbody>
              {clients.map(c => (
                <tr key={c.id} className="border-t border-slate-800">
                  <td className="pr-4 py-1">{c.full_name}</td>
                  <td className="pr-4 py-1">{c.email || '—'}</td>
                  <td className="pr-4 py-1">{c.goal || '—'}</td>
                  <td className="pr-4 py-1">{new Date(c.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Current client's data */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="font-semibold">Data for {current?.full_name || '—'}</div>
          <label className="text-sm flex items-center gap-2">
            <input type="checkbox" checked={showRaw} onChange={(e)=>setShowRaw(e.target.checked)} />
            Show raw JSON
          </label>
        </div>

        {/* Programs list (summaries) */}
        <div>
          <div className="text-slate-400 text-sm mb-1">Programs</div>
          {programs.length === 0 ? (
            <div className="text-slate-500 text-sm">No programs.</div>
          ) : (
            <ul className="list-disc list-inside text-sm space-y-1">
              {programs.map(p => (
                <li key={p.id}>
                  <span className="font-medium">{p.title || `${p.meta?.level || ''} ${p.meta?.goal || 'Program'}`.trim()}</span>
                  {' '}· {new Date(p.created_at).toLocaleString()}
                  {' '}· Days: <b>{Array.isArray(p.days) ? p.days.length : 0}</b>
                </li>
              ))}
            </ul>
          )}
          {showRaw && <pre className="mt-2 text-xs bg-slate-950 border border-slate-800 rounded p-2 overflow-auto">{JSON.stringify(programs, null, 2)}</pre>}
        </div>

        {/* Sessions */}
        <div>
          <div className="text-slate-400 text-sm mb-1">Sessions</div>
          {sessions.length === 0 ? (
            <div className="text-slate-500 text-sm">No sessions.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="text-sm w-full">
                <thead className="text-slate-400">
                  <tr>
                    <th className="text-left pr-4 py-1">Date</th>
                    <th className="text-left pr-4 py-1">RPE</th>
                    <th className="text-left pr-4 py-1">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map(s => (
                    <tr key={s.id} className="border-t border-slate-800">
                      <td className="pr-4 py-1">{new Date(s.date).toLocaleDateString()}</td>
                      <td className="pr-4 py-1">{s.rpe ?? '—'}</td>
                      <td className="pr-4 py-1">{s.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {showRaw && <pre className="mt-2 text-xs bg-slate-950 border border-slate-800 rounded p-2 overflow-auto">{JSON.stringify(sessions, null, 2)}</pre>}
        </div>

        {/* Check-ins */}
        <div>
          <div className="text-slate-400 text-sm mb-1">Check-ins</div>
          {checkins.length === 0 ? (
            <div className="text-slate-500 text-sm">No check-ins.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="text-sm w-full">
                <thead className="text-slate-400">
                  <tr>
                    <th className="text-left pr-4 py-1">Date</th>
                    <th className="text-left pr-4 py-1">Weight (kg)</th>
                    <th className="text-left pr-4 py-1">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {checkins.map(ch => (
                    <tr key={ch.id} className="border-t border-slate-800">
                      <td className="pr-4 py-1">{ch.date}</td>
                      <td className="pr-4 py-1">{ch.weight_kg ?? '—'}</td>
                      <td className="pr-4 py-1">{ch.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {showRaw && <pre className="mt-2 text-xs bg-slate-950 border border-slate-800 rounded p-2 overflow-auto">{JSON.stringify(checkins, null, 2)}</pre>}
        </div>

        {/* Coach notes */}
        <div>
          <div className="text-slate-400 text-sm mb-1">Coach Notes</div>
          {notes.length === 0 ? (
            <div className="text-slate-500 text-sm">No notes.</div>
          ) : (
            <ul className="space-y-2">
              {notes.map(n => (
                <li key={n.id} className="bg-slate-950 border border-slate-800 rounded p-3">
                  <div className="text-xs text-slate-400 mb-1">{new Date(n.created_at).toLocaleString()}</div>
                  <pre className="whitespace-pre-wrap text-sm leading-6">{n.notes}</pre>
                </li>
              ))}
            </ul>
          )}
          {showRaw && <pre className="mt-2 text-xs bg-slate-950 border border-slate-800 rounded p-2 overflow-auto">{JSON.stringify(notes, null, 2)}</pre>}
        </div>
      </section>
    </div>
  );
}
