'use client';
import { useState } from 'react';

export default function StravaPage(){
  const [jsonText, setJsonText] = useState('');
  const [busy, setBusy] = useState(false);

  async function importJson(){
    if (!jsonText.trim()) return alert('Paste JSON first.');
    setBusy(true);
    try{
      const r = await fetch('/api/strava/import', { method:'POST', body: jsonText });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error||'import failed');
      alert(`Imported: ${j.inserted}`);
      setJsonText('');
    }catch(e:any){
      alert('Invalid JSON or import error: ' + (e.message||e));
    }finally{ setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Strava</h1>
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
        <div className="text-sm text-slate-400 mb-1">Paste Strava JSON (one activity, an array, or NDJSON – one JSON per line)</div>
        <textarea className="w-full h-40 bg-slate-800 rounded p-2" value={jsonText} onChange={e=>setJsonText(e.target.value)} />
        <div className="mt-2">
          <button onClick={importJson} disabled={busy} className="bg-blue-600 rounded px-3 py-2">
            {busy ? 'Importing…' : 'Import JSON'}
          </button>
        </div>
      </div>
    </div>
  );
}
