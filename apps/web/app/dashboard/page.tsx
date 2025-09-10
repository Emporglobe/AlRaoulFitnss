// Dashboard page: shows overall stats, weight change and a Strava preview if enabled.
"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { format, subDays } from 'date-fns';

type Stats = {
  clients: number;
  programs: number;
  workouts: number;
  weightDelta: string;
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ clients: 0, programs: 0, workouts: 0, weightDelta: '—' });
  const [strava, setStrava] = useState<any>(null);

  useEffect(() => {
    // Determine active client ID (if set by the user in Settings).
    const activeClient = typeof window !== 'undefined' ? localStorage.getItem('activeClient') : null;
    const since7 = format(subDays(new Date(), 7), 'yyyy-MM-dd');
    const since30 = format(subDays(new Date(), 30), 'yyyy-MM-dd');
    async function load() {
      // Get total clients
      const clientsRes = await supabase.from('clients').select('id');
      // Build queries filtered by active client if present
      let sessionsQuery = supabase.from('sessions').select('id').gte('date', since7);
      let checkinsQuery = supabase.from('checkins').select('date, weight_kg').gte('date', since30).order('date', { ascending: true });
      let programsQuery = supabase.from('programs').select('id');
      if (activeClient) {
        sessionsQuery = sessionsQuery.eq('client_id', activeClient);
        checkinsQuery = checkinsQuery.eq('client_id', activeClient);
        programsQuery = programsQuery.eq('client_id', activeClient);
      }
      // Run queries concurrently
      const [sessionsRes, checkinsRes, programsRes] = await Promise.all([sessionsQuery, checkinsQuery, programsQuery]);
      // Compute weight change
      let weightDelta = '—';
      const weightRows = checkinsRes.data || [];
      if (weightRows.length >= 2) {
        const first = Number(weightRows[0].weight_kg);
        const last = Number(weightRows[weightRows.length - 1].weight_kg);
        weightDelta = `${(last - first).toFixed(1)} kg`;
      }
      setStats({
        clients: clientsRes.data?.length || 0,
        programs: programsRes.data?.length || 0,
        workouts: sessionsRes.data?.length || 0,
        weightDelta,
      });
    }
    load();
    // Load Strava sample if enabled
    if (typeof window !== 'undefined') {
      const useStravaSample = localStorage.getItem('useStravaSample');
      if (useStravaSample === 'true') {
        fetch('/api/strava/oauth/check')
          .then((r) => r.json())
          .then((d) => setStrava(d))
          .catch(() => setStrava(null));
      }
    }
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 p-4 rounded-xl">
          <div className="text-2xl font-bold">{stats.clients}</div>
          <div className="text-slate-400">Clients</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-xl">
          <div className="text-2xl font-bold">{stats.programs}</div>
          <div className="text-slate-400">Programs</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-xl">
          <div className="text-2xl font-bold">{stats.workouts}</div>
          <div className="text-slate-400">Workouts (7d)</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-xl">
          <div className="text-2xl font-bold">{stats.weightDelta}</div>
          <div className="text-slate-400">Weight Δ (30d)</div>
        </div>
      </div>
      {strava?.strava?.athlete && (
        <div className="bg-slate-900 rounded-xl p-4 flex items-center gap-4">
          <img src={strava.strava.athlete.profile} alt="profile" className="w-16 h-16 rounded-full" />
          <div>
            <div className="font-semibold">
              {strava.strava.athlete.firstname} {strava.strava.athlete.lastname}
            </div>
            <div className="text-slate-400 text-sm">
              {strava.strava.athlete.city}, {strava.strava.athlete.country}
            </div>
            <div className="text-slate-400 text-xs">
              Token expires at: {new Date(strava.strava.expires_at * 1000).toLocaleString()}
            </div>
          </div>
        </div>
      )}
      {!strava && (
        <div className="text-slate-500">Enable Strava sample in Settings to display athlete details.</div>
      )}
    </div>
  );
}
