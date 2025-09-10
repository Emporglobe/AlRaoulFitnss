"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCurrentClient } from "@/components/current-client";
import { format, parseISO, subDays } from "date-fns";

type SessionRow = {
  id: string;
  client_id: string | null;
  date: string; // ISO date or date string
  rpe?: number | null;
  notes?: string | null;
};

type CheckinRow = {
  id: string;
  client_id: string | null;
  date: string; // ISO date
  weight_kg?: number | null;
  notes?: string | null;
};

export default function ProgressPage() {
  const { current } = useCurrentClient();
  const [rangeDays, setRangeDays] = useState<number>(30);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [checkins, setCheckins] = useState<CheckinRow[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const since = format(subDays(new Date(), rangeDays), "yyyy-MM-dd");

      let sQuery = supabase
        .from("sessions")
        .select("*")
        .gte("date", since)
        .order("date", { ascending: false });

      let cQuery = supabase
        .from("checkins")
        .select("*")
        .gte("date", since)
        .order("date", { ascending: true });

      if (current?.id) {
        sQuery = sQuery.eq("client_id", current.id);
        cQuery = cQuery.eq("client_id", current.id);
      }

      const [sRes, cRes] = await Promise.all([sQuery, cQuery]);
      setSessions((sRes.data as SessionRow[]) || []);
      setCheckins((cRes.data as CheckinRow[]) || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, rangeDays]);

  const workouts7 = useMemo(() => {
    const seven = subDays(new Date(), 7);
    return sessions.filter((s) => {
      const d = parseISO(String(s.date));
      return d >= seven;
    }).length;
  }, [sessions]);

  const lastSession = useMemo(() => {
    return sessions[0]?.date ? format(parseISO(String(sessions[0].date)), "yyyy-MM-dd") : "—";
  }, [sessions]);

  const weightDelta30 = useMemo(() => {
    if (checkins.length < 2) return "—";
    const first = Number(checkins[0].weight_kg);
    const last = Number(checkins[checkins.length - 1].weight_kg);
    if (Number.isNaN(first) || Number.isNaN(last)) return "—";
    const delta = (last - first).toFixed(1);
    return `${delta} kg`;
  }, [checkins]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Progress</h1>
        <div className="flex gap-2">
          <select
            className="bg-slate-800 rounded px-3 py-2"
            value={String(rangeDays)}
            onChange={(e) => setRangeDays(Number(e.target.value))}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <button onClick={load} className="bg-slate-700 rounded px-3 py-2">
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="text-2xl font-bold">{workouts7}</div>
          <div className="text-slate-400">Workouts (last 7 days)</div>
        </div>
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="text-2xl font-bold">{weightDelta30}</div>
          <div className="text-slate-400">Weight Δ (last 30 days)</div>
        </div>
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="text-2xl font-bold">{lastSession}</div>
          <div className="text-slate-400">Last session date</div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
        <div className="text-lg font-semibold mb-2">Recent Sessions</div>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">RPE</th>
              <th className="p-2">Notes</th>
            </tr>
          </thead>
          <tbody>
            {sessions.slice(0, 15).map((r) => (
              <tr key={r.id} className="border-t border-slate-800">
                <td className="p-2">{format(parseISO(String(r.date)), "yyyy-MM-dd")}</td>
                <td className="p-2">{r.rpe ?? "—"}</td>
                <td className="p-2">{r.notes || "—"}</td>
              </tr>
            ))}
            {!sessions.length && (
              <tr>
                <td className="p-3 text-slate-500" colSpan={3}>
                  No sessions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
        <div className="text-lg font-semibold mb-2">Check-ins (Weight)</div>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-400">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">Weight (kg)</th>
              <th className="p-2">Notes</th>
            </tr>
          </thead>
        <tbody>
          {checkins.map((r) => (
            <tr key={r.id} className="border-top border-slate-800">
              <td className="p-2">{format(parseISO(String(r.date)), "yyyy-MM-dd")}</td>
              <td className="p-2">{r.weight_kg ?? "—"}</td>
              <td className="p-2">{r.notes || "—"}</td>
            </tr>
          ))}
          {!checkins.length && (
            <tr>
              <td className="p-3 text-slate-500" colSpan={3}>
                No check-ins found.
              </td>
            </tr>
          )}
        </tbody>
        </table>
      </div>
    </div>
  );
}
