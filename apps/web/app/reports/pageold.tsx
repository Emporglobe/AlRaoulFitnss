"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCurrentClient } from "@/components/current-client";
import { format, subDays } from "date-fns";

type Section = "sessions" | "checkins" | "programs" | "notes";

type SessionRow = { id: string; client_id: string; date: string; rpe?: number | null; notes?: string | null };
type CheckinRow = { id: string; client_id: string; date: string; weight_kg?: number | null; notes?: string | null };
type ProgramRow = { id: string; client_id: string; title?: string | null; summary?: string | null; created_at: string; meta: any; days: any[] };
type NoteRow = { id: string; client_id: string; created_at: string; notes: string };

export default function ReportsPage() {
  const { current } = useCurrentClient();
  const [rangeDays, setRangeDays] = useState<number>(30);
  const [section, setSection] = useState<Section>("programs");
  const [clientText, setClientText] = useState<string>("");
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [checkins, setCheckins] = useState<CheckinRow[]>([]);
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [showJson, setShowJson] = useState<string | null>(null);

  const since = useMemo(() => format(subDays(new Date(), rangeDays), "yyyy-MM-dd"), [rangeDays]);

  async function run() {
    setLoading(true);
    try {
      // Resolve client IDs if a name filter is provided
      let clientIds: string[] = [];
      if (clientText.trim()) {
        const cRes = await supabase
          .from("clients")
          .select("id, full_name")
          .ilike("full_name", `%${clientText}%`);
        clientIds = (cRes.data || []).map((x: any) => x.id);
      }

      // Also filter by the currently selected client if set
      if (current?.id) {
        // if user typed a different filter we allow intersection; simplest is to prefer current client
        clientIds = clientIds.length ? clientIds.filter((x) => x === current.id) : [current.id];
      }

      // If we have a client set, do targeted queries; else do wide queries
      const filterByClient = clientIds.length > 0;

      // Sessions
      {
        let q = supabase.from("sessions").select("*").gte("date", since).order("date", { ascending: false });
        if (filterByClient) q = q.in("client_id", clientIds);
        const { data } = await q;
        setSessions((data as SessionRow[]) || []);
      }

      // Check-ins
      {
        let q = supabase.from("checkins").select("*").gte("date", since).order("date", { ascending: false });
        if (filterByClient) q = q.in("client_id", clientIds);
        const { data } = await q;
        setCheckins((data as CheckinRow[]) || []);
      }

      // Programs (no date filter; show latest programs)
      {
        let q = supabase.from("programs").select("id, client_id, title, summary, created_at, meta, days").order("created_at", { ascending: false }).limit(50);
        if (filterByClient) q = q.in("client_id", clientIds);
        const { data } = await q;
        setPrograms((data as ProgramRow[]) || []);
      }

      // Coach notes (last N days)
      {
        let q = supabase.from("coach_notes").select("*").gte("created_at", since).order("created_at", { ascending: false });
        if (filterByClient) q = q.in("client_id", clientIds);
        const { data } = await q;
        setNotes((data as NoteRow[]) || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, clientText, rangeDays]);

  function textFromProgram(p: ProgramRow) {
    const lines: string[] = [];
    lines.push(`# ${p.title || "Program"}`);
    if (p.summary) lines.push(p.summary);
    p.days?.forEach((d: any) => {
      lines.push(`\nDay ${d.day} — ${d.session}`);
      d.exercises?.forEach((ex: any) => {
        lines.push(`- ${ex.name} — ${ex.sets} sets | ${ex.reps} reps | RPE ${(ex.RPE ?? ex.rpe) ?? ""}`);
      });
    });
    return lines.join("\n");
  }

  function downloadText(filename: string, text: string) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCSV(filename: string, rows: any[], headers: string[]) {
    const csv = [headers.join(",")]
      .concat(rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")))
      .join("\n");
    downloadText(filename, csv);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reports</h1>
        <div className="flex gap-2">
          <select
            className="bg-slate-800 rounded px-3 py-2"
            value={String(rangeDays)}
            onChange={(e) => setRangeDays(Number(e.target.value))}
            title="Date range for sessions/check-ins/notes"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>

          <input
            className="bg-slate-800 rounded px-3 py-2"
            placeholder="Filter by name (optional)"
            value={clientText}
            onChange={(e) => setClientText(e.target.value)}
            title="Filter results by client full name"
          />

          <select
            className="bg-slate-800 rounded px-3 py-2"
            value={section}
            onChange={(e) => setSection(e.target.value as Section)}
            title="Choose which dataset to view"
          >
            <option value="programs">Programs</option>
            <option value="sessions">Sessions</option>
            <option value="checkins">Check-ins</option>
            <option value="notes">Coach notes</option>
          </select>

          <button onClick={run} className="bg-slate-700 rounded px-3 py-2">
            {loading ? "Generating…" : "Generate"}
          </button>
          <button onClick={() => window.print()} className="bg-slate-700 rounded px-3 py-2">Print</button>
        </div>
      </div>

      {/* PROGRAMS */}
      {section === "programs" && (
        <div className="space-y-4">
          {!programs.length && <div className="text-slate-400">No programs found.</div>}

          {programs.map((p) => (
            <div key={p.id} className="bg-slate-900 rounded-xl p-4 border border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{p.title || "Program"}</div>
                  <div className="text-slate-400 text-sm">
                    {current?.full_name ? `Client: ${current.full_name}` : `Client ID: ${p.client_id}`}
                    {" • "}
                    Created: {format(new Date(p.created_at), "yyyy-MM-dd HH:mm")}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadText(`${(p.title || "program").replace(/\s+/g, "_")}.txt`, textFromProgram(p))}
                    className="bg-slate-700 rounded px-3 py-2"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => setShowJson(showJson === p.id ? null : p.id)}
                    className="bg-slate-700 rounded px-3 py-2"
                  >
                    {showJson === p.id ? "Hide JSON" : "Show JSON"}
                  </button>
                </div>
              </div>

              {showJson !== p.id && (
                <div className="mt-3">
                  {p.days?.map((d: any) => (
                    <div key={d.day} className="mb-3">
                      <div className="font-semibold">Day {d.day} – {d.session}</div>
                      <ol className="list-decimal list-inside space-y-1">
                        {d.exercises?.map((ex: any, i: number) => (
                          <li key={i}>{ex.name} — {ex.sets} sets | {ex.reps} reps | RPE {(ex.RPE ?? ex.rpe) ?? ""}</li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              )}

              {showJson === p.id && (
                <pre className="bg-slate-800 rounded p-3 overflow-auto text-xs">
{JSON.stringify(p, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SESSIONS */}
      {section === "sessions" && (
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="mb-3 flex gap-2">
            <button
              onClick={() => downloadCSV("sessions.csv", sessions, ["date", "rpe", "notes", "client_id"])}
              className="bg-slate-700 rounded px-3 py-2"
            >
              Download CSV
            </button>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-slate-400">
              <tr>
                <th className="p-2">Date</th>
                <th className="p-2">RPE</th>
                <th className="p-2">Notes</th>
                <th className="p-2">Client</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((r) => (
                <tr className="border-t border-slate-800" key={r.id}>
                  <td className="p-2">{format(new Date(r.date), "yyyy-MM-dd")}</td>
                  <td className="p-2">{r.rpe ?? "—"}</td>
                  <td className="p-2">{r.notes || "—"}</td>
                  <td className="p-2">{current?.full_name || r.client_id}</td>
                </tr>
              ))}
              {!sessions.length && (
                <tr><td className="p-3 text-slate-500" colSpan={4}>No sessions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CHECK-INS */}
      {section === "checkins" && (
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <div className="mb-3 flex gap-2">
            <button
              onClick={() => downloadCSV("checkins.csv", checkins, ["date", "weight_kg", "notes", "client_id"])}
              className="bg-slate-700 rounded px-3 py-2"
            >
              Download CSV
            </button>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-slate-400">
              <tr>
                <th className="p-2">Date</th>
                <th className="p-2">Weight (kg)</th>
                <th className="p-2">Notes</th>
                <th className="p-2">Client</th>
              </tr>
            </thead>
            <tbody>
              {checkins.map((r) => (
                <tr className="border-t border-slate-800" key={r.id}>
                  <td className="p-2">{format(new Date(r.date), "yyyy-MM-dd")}</td>
                  <td className="p-2">{r.weight_kg ?? "—"}</td>
                  <td className="p-2">{r.notes || "—"}</td>
                  <td className="p-2">{current?.full_name || r.client_id}</td>
                </tr>
              ))}
              {!checkins.length && (
                <tr><td className="p-3 text-slate-500" colSpan={4}>No check-ins found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* NOTES */}
      {section === "notes" && (
        <div className="space-y-3">
          {!notes.length && <div className="text-slate-400">No coach notes found.</div>}
          {notes.map((n) => (
            <div key={n.id} className="bg-slate-900 rounded-xl p-4 border border-slate-800">
              <div className="text-slate-400 text-sm mb-2">
                {current?.full_name ? `Client: ${current.full_name}` : `Client ID: ${n.client_id}`} • {format(new Date(n.created_at), "yyyy-MM-dd HH:mm")}
              </div>
              <pre className="whitespace-pre-wrap text-sm">{n.notes}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
