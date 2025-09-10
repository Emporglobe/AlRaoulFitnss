'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCurrentClient } from '@/components/current-client';

type ProgramRow = {
  id: string;
  client_id: string;
  title: string | null;
  summary: string | null;
  created_at: string;
  meta: any;
  days: any[];
};

export default function ProgramsPage() {
  const { current } = useCurrentClient();
  const [rows, setRows] = useState<ProgramRow[]>([]);
  const [showJson, setShowJson] = useState(false);

  useEffect(() => {
    (async () => {
      if (!current?.id) { setRows([]); return; }
      const { data } = await supabase
        .from('programs')
        .select('id, client_id, title, summary, created_at, meta, days')
        .eq('client_id', current.id)
        .order('created_at', { ascending: false })
        .limit(10);
      setRows(data || []);
    })();
  }, [current?.id]);

  function printPage() {
    window.print();
  }

  function mailtoProgram(p: ProgramRow) {
    const subject = encodeURIComponent(p.title || 'Program');
    const body = encodeURIComponent(renderAsText(p));
    window.location.href = `mailto:${''}?subject=${subject}&body=${body}`;
  }

  function renderAsText(p: ProgramRow) {
    const lines: string[] = [];
    lines.push(`# ${p.title || 'Program'}`);
    if (p.summary) lines.push(p.summary);
    p.days?.forEach((d: any) => {
      lines.push(`\nDay ${d.day} — ${d.session}`);
      d.exercises?.forEach((ex: any) => {
        lines.push(`- ${ex.name} — ${ex.sets} sets | ${ex.reps} reps | RPE ${ex.RPE}`);
      });
    });
    return lines.join('\n');
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Programs</h1>
      <div className="text-slate-400">Client: <b className="text-slate-200">{current?.full_name || 'None selected'}</b></div>

      {rows.length === 0 && <div className="text-slate-400">No programs yet.</div>}

      {rows.map(p => (
        <div key={p.id} className="bg-slate-900 rounded-xl border border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">{p.title || 'Program'}</div>
              <div className="text-slate-400 text-sm">{p.summary || ''}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowJson(s => !s)} className="bg-slate-700 rounded px-3 py-2">
                {showJson ? 'Hide JSON' : 'View JSON'}
              </button>
              <button onClick={() => mailtoProgram(p)} className="bg-slate-700 rounded px-3 py-2">Email Draft</button>
              <button onClick={printPage} className="bg-slate-700 rounded px-3 py-2">Print</button>
            </div>
          </div>

          {!showJson && (
            <div className="mt-3 space-y-3">
              {p.days?.map((d: any) => (
                <div key={d.day}>
                  <div className="font-semibold">Day {d.day} — {d.session}</div>
                  <ol className="list-decimal list-inside space-y-1">
                    {d.exercises?.map((ex: any, i: number) => (
                      <li key={i}>{ex.name} — {ex.sets} sets | {ex.reps} reps | RPE {ex.RPE}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}

          {showJson && (
            <pre className="mt-3 bg-slate-800 rounded p-3 overflow-auto text-xs">
{JSON.stringify(p, null, 2)}
            </pre>
          )}
        </div>
      ))}
    </div>
  );
}
