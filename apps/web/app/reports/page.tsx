"use client";

import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { useCurrentClient } from "@/components/current-client";
import { format, subDays } from "date-fns";

type Section = "programs" | "sessions" | "checkins" | "notes";

export default function Reports() {
  const { current } = useCurrentClient();
  const [range, setRange] = useState(30);
  const [section, setSection] = useState<Section>("programs");
  const [clientFilter, setClientFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [programs, setPrograms] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [checkins, setCheckins] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const since = useMemo(() => format(subDays(new Date(), range), "yyyy-MM-dd"), [range]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        let clientIds: string[] = [];
        if (clientFilter.trim()) {
          const { data } = await supabase.from('clients')
            .select('id')
            .ilike('full_name', `%${clientFilter}%`);
          clientIds = (data || []).map((c:any) => c.id);
        }
        if (current?.id) {
          clientIds = clientIds.length ? clientIds.filter(id => id === current.id) : [current.id];
        }

        // sessions
        {
          let q = supabase.from('sessions').select('*').gte('date', since);
          if (clientIds.length) q = q.in('client_id', clientIds);
          const { data } = await q;
          setSessions(data || []);
        }
        // checkins
        {
          let q = supabase.from('checkins').select('*').gte('date', since);
          if (clientIds.length) q = q.in('client_id', clientIds);
          const { data } = await q;
          setCheckins(data || []);
        }
        // programs
        {
          let q = supabase.from('programs').select('*').order('created_at', { ascending: false }).limit(50);
          if (clientIds.length) q = q.in('client_id', clientIds);
          const { data } = await q;
          setPrograms(data || []);
        }
        // notes
        {
          let q = supabase.from('coach_notes').select('*').gte('created_at', since);
          if (clientIds.length) q = q.in('client_id', clientIds);
          const { data } = await q;
          setNotes(data || []);
        }
      } finally { setLoading(false); }
    }
    load();
  }, [current?.id, clientFilter, range]);

  function toTxtProgram(p:any) {
    let lines = [`# ${p.title || 'Program'}`];
    if (p.summary) lines.push(p.summary);
    (p.days||[]).forEach((d:any) => {
      lines.push(`Day ${d.day} – ${d.session}`);
      (d.exercises||[]).forEach((ex:any) => {
        lines.push(`- ${ex.name} — ${ex.sets} sets | ${ex.reps} reps | RPE ${(ex.RPE ?? ex.rpe) ?? ''}`);
      });
    });
    return lines.join('\n');
  }

  function download(filename:string, text:string) {
    const blob = new Blob([text], { type:'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <div className="flex flex-wrap gap-2">
        <select className="bg-slate-800 rounded px-3 py-2" value={String(range)} onChange={e=>setRange(Number(e.target.value))}>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
        <input className="bg-slate-800 rounded px-3 py-2" placeholder="Filter by name (optional)"
          value={clientFilter} onChange={e=>setClientFilter(e.target.value)} />
        <select className="bg-slate-800 rounded px-3 py-2" value={section} onChange={e=>setSection(e.target.value as Section)}>
          <option value="programs">Programs</option>
          <option value="sessions">Sessions</option>
          <option value="checkins">Check-ins</option>
          <option value="notes">Notes</option>
        </select>
        <button onClick={()=>window.print()} className="bg-slate-700 rounded px-3 py-2">Print</button>
      </div>

      {loading && <div className="text-slate-400">Loading…</div>}

      {/* Programs */}
      {section === 'programs' && programs.map(p => (
        <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">{p.title || 'Program'}</div>
              <div className="text-slate-400 text-sm">{new Date(p.created_at).toLocaleString()}</div>
            </div>
            <button onClick={()=>download(`${(p.title||'program').replace(/\s+/g,'_')}.txt`, toTxtProgram(p))}
              className="bg-slate-700 rounded px-3 py-2">Download</button>
          </div>
          {Array.isArray(p.days) && p.days.map((d:any) => (
            <div key={d.day} className="mt-2">
              <div className="font-medium text-slate-300">Day {d.day} – {d.session}</div>
              <ul className="list-disc list-inside text-sm">
                {(d.exercises||[]).map((ex:any,i:number) => (
                  <li key={i}>{ex.name} — {ex.sets} sets | {ex.reps} reps | RPE {(ex.RPE ?? ex.rpe) ?? ''}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}

      {/* Sessions */}
      {section === 'sessions' && (
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400"><tr><th className="p-2">Date</th><th className="p-2">RPE</th><th className="p-2">Notes</th><th className="p-2">Client</th></tr></thead>
          <tbody>
            {sessions.map((s:any) => (
              <tr key={s.id} className="border-t border-slate-800">
                <td className="p-2">{s.date}</td>
                <td className="p-2">{s.rpe ?? '—'}</td>
                <td className="p-2">{s.notes || '—'}</td>
                <td className="p-2">{current?.full_name || s.client_id}</td>
              </tr>
            ))}
            {!sessions.length && <tr><td colSpan={4} className="p-3 text-slate-500">No sessions found.</td></tr>}
          </tbody>
        </table>
      )}

      {/* Check‑ins */}
      {section === 'checkins' && (
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400"><tr><th className="p-2">Date</th><th className="p-2">Weight (kg)</th><th className="p-2">Notes</th><th className="p-2">Client</th></tr></thead>
          <tbody>
            {checkins.map((c:any) => (
              <tr key={c.id} className="border-t border-slate-800">
                <td className="p-2">{c.date}</td>
                <td className="p-2">{c.weight_kg ?? '—'}</td>
                <td className="p-2">{c.notes || '—'}</td>
                <td className="p-2">{current?.full_name || c.client_id}</td>
              </tr>
            ))}
            {!checkins.length && <tr><td colSpan={4} className="p-3 text-slate-500">No check‑ins found.</td></tr>}
          </tbody>
        </table>
      )}

      {/* Notes */}
      {section === 'notes' && (
        <ul className="space-y-3">
          {notes.map((n:any) => (
            <li key={n.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 mb-1">{n.created_at?.slice(0, 16)?.replace('T',' ')} · {current?.full_name || n.client_id}</div>
              <pre className="whitespace-pre-wrap text-sm">{n.notes}</pre>
            </li>
          ))}
          {!notes.length && <li className="text-slate-500">No notes found.</li>}
        </ul>
      )}
    </div>
  );
}
