"use client";

import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { useCurrentClient } from "@/components/current-client";
import { format, parseISO, subDays } from "date-fns";

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-slate-400">{title}</div>
    </div>
  );
}

export default function Progress() {
  const { current } = useCurrentClient();
  const [rangeDays, setRangeDays] = useState(30);
  const [sessions, setSessions] = useState<any[]>([]);
  const [checkins, setCheckins] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const since = format(subDays(new Date(), rangeDays), "yyyy-MM-dd");
      let sQuery = supabase.from("sessions").select("*").gte("date", since).order("date", { ascending: false });
      let cQuery = supabase.from("checkins").select("*").gte("date", since).order("date", { ascending: true });
      if (current?.id) {
        sQuery = sQuery.eq("client_id", current.id);
        cQuery = cQuery.eq("client_id", current.id);
      }
      const [sRes, cRes] = await Promise.all([sQuery, cQuery]);
      setSessions(sRes.data || []);
      setCheckins(cRes.data || []);
      setLoading(false);
    }
    load();
  }, [current?.id, rangeDays]);

  const workouts7 = useMemo(() => {
    const seven = subDays(new Date(), 7);
    return sessions.filter(s => parseISO(s.date) >= seven).length;
  }, [sessions]);

  const lastSession = sessions[0]?.date ? format(parseISO(sessions[0].date), "yyyy-MM-dd") : "—";
  const weightDelta30 = useMemo(() => {
    if (checkins.length < 2) return "—";
    const first = Number(checkins[0].weight_kg);
    const last = Number(checkins[checkins.length - 1].weight_kg);
    if (Number.isNaN(first) || Number.isNaN(last)) return "—";
    return `${(last - first).toFixed(1)} kg`;
  }, [checkins]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Progress</h1>
        <div className="flex gap-2">
          <select className="bg-slate-800 rounded px-3 py-2" value={String(rangeDays)}
            onChange={e => setRangeDays(Number(e.target.value))}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Workouts (7d)" value={String(workouts7)} />
        <Card title="Weight Δ (30d)" value={weightDelta30} />
        <Card title="Last session date" value={lastSession} />
      </div>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
        <div className="text-lg font-semibold mb-2">Recent Sessions</div>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400">
            <tr><th className="p-2">Date</th><th className="p-2">RPE</th><th className="p-2">Notes</th></tr>
          </thead>
          <tbody>
            {sessions.slice(0, 15).map(r => (
              <tr key={r.id} className="border-t border-slate-800">
                <td className="p-2">{format(parseISO(r.date), "yyyy-MM-dd")}</td>
                <td className="p-2">{r.rpe ?? "—"}</td>
                <td className="p-2">{r.notes || "—"}</td>
              </tr>
            ))}
            {!sessions.length && <tr><td colSpan={3} className="p-3 text-slate-500">No sessions found.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
        <div className="text-lg font-semibold mb-2">Check‑ins (Weight)</div>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400">
            <tr><th className="p-2">Date</th><th className="p-2">Weight (kg)</th><th className="p-2">Notes</th></tr>
          </thead>
          <tbody>
            {checkins.map(r => (
              <tr key={r.id} className="border-t border-slate-800">
                <td className="p-2">{format(parseISO(r.date), "yyyy-MM-dd")}</td>
                <td className="p-2">{r.weight_kg ?? "—"}</td>
                <td className="p-2">{r.notes || "—"}</td>
              </tr>
            ))}
            {!checkins.length && <tr><td colSpan={3} className="p-3 text-slate-500">No check‑ins found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
