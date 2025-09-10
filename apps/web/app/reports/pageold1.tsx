"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCurrentClient } from "@/components/current-client";
import { format, subDays } from "date-fns";

type Section = "programs" | "sessions" | "checkins" | "notes";

export default function ReportsPage() {
  const { current } = useCurrentClient();
  const [rangeDays, setRangeDays] = useState(30);
  const [clientFilter, setClientFilter] = useState("");
  const [section, setSection] = useState<Section>("programs");
  const [loading, setLoading] = useState(false);
  const [programs, setPrograms] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    async function run(){
      setLoading(true);
      const since = format(subDays(new Date(), rangeDays), "yyyy-MM-dd");
      let clientIds: string[] = [];
      if (clientFilter.trim()) {
        const cRes = await supabase.from('clients')
          .select('id')
          .ilike('full_name', `%${clientFilter}%`);
        clientIds = (cRes.data||[]).map((c:any)=>c.id);
      }
      if (current?.id) {
        clientIds = clientIds.length ? clientIds.filter(id=>id===current.id) : [current.id];
      }
      // Sessions
      {
        let q = supabase.from('sessions').select('*').gte('date', since).order('date',{ascending:false});
        if (clientIds.length) q = q.in('client_id', clientIds);
        const { data } = await q;
        setSessions(data || []);
      }
      // Check-ins
      {
        let q = supabase.from('checkins').select('*').gte('date', since).order('date',{ascending:false});
        if (clientIds.length) q = q.in('client_id', clientIds);
        const { data } = await q;
        setCheckins(data || []);
      }
      // Programs (no date filter)
      {
        let q = supabase.from('programs').select('*').order('created_at',{ascending:false}).limit(50);
        if (clientIds.length) q = q.in('client_id', clientIds);
        const { data } = await q;
        setPrograms(data || []);
      }
      // Notes (past range)
      {
        let q = supabase.from('coach_notes').select('*').gte('created_at', since).order('created_at',{ascending:false});
        if (clientIds.length) q = q.in('client_id', clientIds);
        const { data } = await q;
        setNotes(data || []);
      }
      setLoading(false);
    }
    run();
  }, [current?.id, clientFilter, rangeDays]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <div className="flex flex-wrap gap-2">
        <select className="bg-slate-800 rounded px-3 py-2" value={String(rangeDays)} onChange={e=>setRangeDays(Number(e.target.value))}>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
        <input
          className="bg-slate-800 rounded px-3 py-2"
          placeholder="Filter by name (optional)"
          value={clientFilter}
          onChange={e=>setClientFilter(e.target.value)}
        />
        <select className="bg-slate-800 rounded px-3 py-2" value={section} onChange={e=>setSection(e.target.value as Section)}>
          <option value="programs">Programs</option>
          <option value="sessions">Sessions</option>
          <option value="checkins">Check-ins</option>
          <option value="notes">Coach notes</option>
        </select>
        <button onClick={()=>window.print()} className="bg-slate-700 rounded px-3 py-2">Print</button>
      </div>

      {loading && <div className="text-slate-400">Loading…</div>}

      {section==='programs' && programs.map((p:any)=>(
        <div key={p.id} className="bg-slate-900 rounded-xl p-4 border border-slate-800 mb-3">
          <div className="font-semibold">{p.title || 'Program'} – {p.created_at?.slice(0,16)?.replace('T',' ')}</div>
          {Array.isArray(p.days) && p.days.map((d:any)=>(
            <div key={d.day} className="mt-2">
              <div className="font-medium text-slate-300">Day {d.day} – {d.session}</div>
              <ol className="list-decimal list-inside text-sm">
                {d.exercises?.map((ex:any,i:number)=><li key={i}>{ex.name} – {ex.sets} sets | {ex.reps} reps | RPE {(ex.RPE ?? ex.rpe) ?? ''}</li>)}
              </ol>
            </div>
          ))}
        </div>
      ))}

      {section==='sessions' && (
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400"><tr><th className="p-2">Date</th><th className="p-2">RPE</th><th className="p-2">Notes</th><th className="p-2">Client</th></tr></thead>
          <tbody>
          {sessions.map((s:any)=>(
            <tr key={s.id} className="border-t border-slate-800">
              <td className="p-2">{s.date}</td><td className="p-2">{s.rpe ?? '—'}</td><td className="p-2">{s.notes||'—'}</td><td className="p-2">{current?.full_name || s.client_id}</td>
            </tr>
          ))}
          {!sessions.length && <tr><td colSpan={4} className="p-3 text-slate-500">No sessions found.</td></tr>}
          </tbody>
        </table>
      )}

      {section==='checkins' && (
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400"><tr><th className="p-2">Date</th><th className="p-2">Weight (kg)</th><th className="p-2">Notes</th><th className="p-2">Client</th></tr></thead>
          <tbody>
          {checkins.map((c:any)=>(
            <tr key={c.id} className="border-t border-slate-800">
              <td className="p-2">{c.date}</td><td className="p-2">{c.weight_kg ?? '—'}</td><td className="p-2">{c.notes || '—'}</td><td className="p-2">{current?.full_name || c.client_id}</td>
            </tr>
          ))}
          {!checkins.length && <tr><td colSpan={4} className="p-3 text-slate-500">No check-ins found.</td></tr>}
          </tbody>
        </table>
      )}

      {section==='notes' && (
        <ul className="space-y-3">
          {notes.map((n:any)=>(
            <li key={n.id} className="bg-slate-900 rounded-xl p-4 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">{n.created_at?.slice(0,16)?.replace('T',' ')} • {current?.full_name || n.client_id}</div>
              <pre className="whitespace-pre-wrap text-sm">{n.notes}</pre>
            </li>
          ))}
          {!notes.length && <li className="text-slate-500 text-sm">No notes found.</li>}
        </ul>
      )}
    </div>
  );
}
