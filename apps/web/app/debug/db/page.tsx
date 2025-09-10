'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCurrentClient } from '@/components/current-client';

export default function DebugDBPage(){
  const { current } = useCurrentClient();
  const [clients, setClients] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [checkins, setCheckins] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [showJson, setShowJson] = useState(false);

  useEffect(()=>{ (async ()=>{
    const { data: c } = await supabase.from('clients').select('*').order('created_at',{ascending:false}).limit(50);
    setClients(c||[]);
    if (!current?.id) return;
    const [p,s,ch,n] = await Promise.all([
      supabase.from('programs').select('*').eq('client_id', current.id).order('created_at',{ascending:false}),
      supabase.from('sessions').select('*').eq('client_id', current.id).order('date',{ascending:false}),
      supabase.from('checkins').select('*').eq('client_id', current.id).order('date',{ascending:false}),
      supabase.from('coach_notes').select('*').eq('client_id', current.id).order('created_at',{ascending:false}),
    ]);
    setPrograms(p.data||[]); setSessions(s.data||[]);
    setCheckins(ch.data||[]); setNotes(n.data||[]);
  })(); },[current?.id]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">DB Debug</h1>
      <div>Current client: <b>{current?.full_name || '—'}</b> ({current?.id || '—'})</div>
      <button className="bg-slate-700 rounded px-3 py-2" onClick={()=>setShowJson(v=>!v)}>
        {showJson?'Show text':'Show raw JSON'}
      </button>

      <Section title="Clients (latest 50)">
        {!showJson ? (
          <ul className="list-disc list-inside text-sm">
            {clients.map(c=>(
              <li key={c.id}>{c.full_name} — {c.email||'no email'} — {c.goal||'no goal'}</li>
            ))}
          </ul>
        ) : (<Pre o={clients} />)}
      </Section>

      <Section title="Programs for current client">
        {!current?.id ? 'Pick a client' :
          (!showJson ? programs.map((p:any)=>(
            <div key={p.id} className="mb-3">
              <div className="font-semibold">{p.title || 'Program'} ({new Date(p.created_at).toLocaleString()})</div>
              {Array.isArray(p.days) && p.days.map((d:any)=>(
                <div key={d.day}>
                  <div className="text-sm font-medium">Day {d.day} — {d.session}</div>
                  <ul className="list-disc list-inside text-sm">
                    {d.exercises?.map((ex:any,i:number)=>(
                      <li key={i}>{ex.name} — {ex.sets}×{ex.reps} (RPE {ex.RPE ?? ex.rpe ?? ''})</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )) : <Pre o={programs} />)
        }
      </Section>

      <Section title="Sessions for current client">
        {!current?.id ? 'Pick a client' : (!showJson ? (
          <ul className="list-disc list-inside text-sm">
            {sessions.map(s=>(<li key={s.id}>{s.date} — RPE {s.rpe ?? '—'} — {s.notes||'—'}</li>))}
          </ul>
        ) : <Pre o={sessions} />)}
      </Section>

      <Section title="Checkins for current client">
        {!current?.id ? 'Pick a client' : (!showJson ? (
          <ul className="list-disc list-inside text-sm">
            {checkins.map(s=>(<li key={s.id}>{s.date} — {s.weight_kg ?? '—'} kg — {s.notes||'—'}</li>))}
          </ul>
        ) : <Pre o={checkins} />)}
      </Section>

      <Section title="Coach notes for current client">
        {!current?.id ? 'Pick a client' : (!showJson ? (
          <ul className="list-disc list-inside text-sm">
            {notes.map(n=>(<li key={n.id}><span className="text-slate-400 text-xs">{new Date(n.created_at).toLocaleString()}</span><br/>{n.notes}</li>))}
          </ul>
        ) : <Pre o={notes} />)}
      </Section>
    </div>
  );
}

function Section({title, children}:{title:string; children:any}){
  return (
    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
      <div className="text-lg font-semibold mb-2">{title}</div>
      <div>{children}</div>
    </div>
  );
}

function Pre({o}:{o:any}){ return <pre className="bg-slate-900 border border-slate-800 p-3 rounded text-xs overflow-auto">{JSON.stringify(o,null,2)}</pre>; }
