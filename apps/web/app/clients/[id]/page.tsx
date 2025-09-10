'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

type Program = {
  id: string;
  client_id: string;
  title: string | null;
  summary: string | null;
  meta: any;
  days: any[];
};

export default function ClientProgramPage() {
  const params = useParams<{ id: string }>();
  const sp = useSearchParams();
  const programId = sp.get('program') || '';
  const [program, setProgram] = useState<Program | null>(null);
  const [clientName, setClientName] = useState('');
  const [mode, setMode] = useState<'text' | 'json'>('text');

  useEffect(() => {
    (async () => {
      // get client name
      const { data: c } = await supabase.from('clients').select('full_name').eq('id', params.id).single();
      setClientName(c?.full_name || '');
      // get program
      if (programId) {
        const { data: p } = await supabase.from('programs').select('*').eq('id', programId).single();
        setProgram(p || null);
      } else {
        // fallback to latest
        const { data: p } = await supabase.from('programs').select('*').eq('client_id', params.id).order('created_at', { ascending:false }).limit(1).single();
        setProgram(p || null);
      }
    })();
  }, [params.id, programId]);

  function toMd(p: Program) {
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

  function printPage() {
    window.print();
  }

  if (!program) {
    return <div>No program found.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Client Program</h1>
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div><b>Name:</b> {clientName || '—'}</div>
        <div><b>Goal:</b> {program.meta?.goal || '—'}</div>
      </div>
      <div className="flex gap-2">
      <button className={`px-3 py-2 rounded ${mode==='text'?'bg-blue-600':'bg-slate-700'}`} onClick={()=>setMode('text')}>Text</button>
      <button className={`px-3 py-2 rounded ${mode==='json'?'bg-blue-600':'bg-slate-700'}`} onClick={()=>setMode('json')}>JSON</button>
      <button onClick={printPage} className="bg-slate-700 rounded px-3 py-2">Print</button>
      </div>
      {mode === 'text' ? (
        <div className="space-y-3">
          {program.days?.map((d:any) => (
            <div key={d.day}>
              <div className="font-semibold">Day {d.day} – {d.session}</div>
              <ul className="list-disc list-inside">
                {d.exercises?.map((ex:any, i:number) => (
                  <li key={i}>{ex.name} — {ex.sets} sets | {ex.reps} reps | RPE {(ex.RPE ?? ex.rpe) ?? ''}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <pre className="bg-slate-800 p-3 rounded text-xs overflow-auto">
{JSON.stringify(program.days, null, 2)}
        </pre>
      )}
    </div>
  );
}
