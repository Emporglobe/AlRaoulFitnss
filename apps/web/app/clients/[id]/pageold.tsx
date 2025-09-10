// apps/web/app/clients/[id]/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function ClientDetail(){
  const params = useParams(); // { id: '...' }
  const clientId = String(params.id);
  const [client, setClient] = useState<any>(null);
  const [program, setProgram] = useState<any>(null);

  useEffect(()=>{(async()=>{
    const c = await supabase.from('clients').select('*').eq('id', clientId).single();
    setClient(c.data);
    const p = await supabase.from('programs').select('*').eq('client_id', clientId).order('created_at',{ascending:false}).limit(1);
    setProgram(p.data?.[0] || null);
  })()},[clientId]);

  function downloadProgram(){
    if (!client || !program) return;
    const title = `Program_${client.full_name.replace(/\s+/g,'_')}.md`;
    const lines: string[] = [];
    lines.push(`# Program – ${client.full_name}`);
    lines.push(`Goal: ${client.goal || '—'}`);
    lines.push('');
    (program.days || []).forEach((d:any)=> {
      lines.push(`## Day ${d.day} – ${d.session}`);
      (d.exercises||[]).forEach((ex:any)=> {
        lines.push(`- ${ex.name} — ${ex.sets} sets | ${ex.reps} reps | RPE ${ex.RPE}`);
      });
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type:'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = title;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function printProgram(){
    const pre = document.getElementById('program-print');
    const w = window.open('','_blank','width=800,height=900');
    if (!w || !pre) return;
    w.document.write(`<pre style="font-family:Inter,system-ui,Segoe UI,Arial;white-space:pre-wrap">${pre.textContent}</pre>`);
    w.document.close();
    w.print();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Client Program</h1>
      {!client && <div className="text-slate-400">Loading…</div>}

      {client && (
        <div className="bg-slate-900 p-4 rounded-xl">
          <div><b>Name:</b> {client.full_name}</div>
          <div><b>Goal:</b> {client.goal || '—'}</div>
        </div>
      )}

      {!program && <div className="text-slate-400">No program assigned.</div>}
      {program && (
        <div className="bg-slate-900 p-4 rounded-xl">
          <div className="text-lg font-semibold mb-2">Program</div>
          <pre id="program-print" className="whitespace-pre-wrap text-sm">
{JSON.stringify(program.days, null, 2)}
          </pre>
          <div className="mt-3 flex gap-2">
            <button className="bg-slate-700 rounded px-3 py-2" onClick={downloadProgram}>Download .md</button>
            <button className="bg-slate-700 rounded px-3 py-2" onClick={printProgram}>Print</button>
          </div>
        </div>
      )}
    </div>
  );
}
