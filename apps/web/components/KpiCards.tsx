export default function KpiCards() {
  const kpis = [
    { label: 'Workouts this week', value: '0/0' },
    { label: 'New PRs', value: '0' },
    { label: 'Weight Δ (30d)', value: '–' }
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {kpis.map((kpi, idx) => (
        <div key={idx} className="bg-zinc-800 p-4 rounded shadow">
          <div className="text-xl font-semibold">{kpi.value}</div>
          <div className="text-sm text-zinc-400">{kpi.label}</div>
        </div>
      ))}
    </div>
  );
}