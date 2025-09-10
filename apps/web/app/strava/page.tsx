'use client';
import { useState } from 'react';

const sample = {
  "ok": true,
  "strava": {
    "token_type": "Bearer",
    "expires_at": 1756743631,
    "expires_in": 17279,
    "refresh_token": "SAMPLE_REFRESH",
    "access_token": "SAMPLE_ACCESS",
    "athlete": {
      "id": 173077095,
      "username": null,
      "resource_state": 2,
      "firstname": "Adrian",
      "lastname": "Negru",
      "city": "București",
      "state": "București",
      "country": "Romania",
      "sex": "M",
      "premium": false,
      "created_at": "2025-06-20T09:37:26Z",
      "updated_at": "2025-06-20T09:44:13Z",
      "profile": "https://lh3.googleusercontent.com/a/ACg8ocILFstel9ckG22G9N2H5RiW0bMBzAIAHepvz9-OKVHZNflvfg=s96-c"
    }
  }
};

export default function StravaPage() {
  const [out, setOut] = useState<any>(null);
  const [jsonText, setJsonText] = useState('');

  const connect = () => { window.location.href = '/api/strava/oauth/authorize'; };
  const check = async () => {
    const r = await fetch('/api/strava/oauth/check');
    setOut(await r.json());
  };
  const loadSample = () => setOut(sample);

  async function importJson() {
    try {
      const obj = JSON.parse(jsonText);
      const r = await fetch('/api/strava/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(obj)
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'import failed');
      alert('Imported: ' + j.inserted);
      setJsonText('');
    } catch (e: any) {
      alert('Invalid JSON or import error: ' + e.message);
    }
  }

  const athlete = out?.strava?.athlete;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Strava</h1>
      <div className="flex flex-wrap gap-2 mb-3">
        <button onClick={connect} className="bg-orange-500 rounded px-4 py-2">Connect Strava</button>
        <button onClick={check} className="bg-slate-700 rounded px-4 py-2">Check Token</button>
        <button onClick={loadSample} className="bg-slate-700 rounded px-4 py-2">Load Sample Client</button>
      </div>

      {!out && <div className="text-slate-400 mb-4">No Strava data loaded yet.</div>}

      {athlete && (
        <div className="bg-slate-900 rounded-xl p-4 flex gap-4 items-center mb-4">
          <img src={athlete.profile} alt="profile" className="w-16 h-16 rounded-full" />
          <div>
            <div className="font-semibold">{athlete.firstname} {athlete.lastname}</div>
            <div className="text-slate-400 text-sm">{athlete.city}, {athlete.country}</div>
            {out?.strava?.expires_at && (
              <div className="text-slate-400 text-sm">
                Token expires: {new Date(out.strava.expires_at * 1000).toLocaleString()}
              </div>
            )}
          </div>
        </div>
      )}

      {out && !athlete && (
        <pre className="bg-slate-900 p-4 rounded-xl overflow-auto text-xs mt-4">
          {JSON.stringify(out, null, 2)}
        </pre>
      )}

      <div className="mt-4 bg-slate-900 rounded-xl p-3">
        <div className="text-sm text-slate-400 mb-1">
          Paste Strava JSON (single activity or array) and click Import
        </div>
        <textarea
          className="w-full bg-slate-800 rounded p-2 h-32"
          value={jsonText}
          onChange={e => setJsonText(e.target.value)}
        />
        <div className="mt-2">
          <button onClick={importJson} className="bg-blue-600 rounded px-3 py-2">
            Import JSON
          </button>
        </div>
      </div>
    </div>
  );
}
