import KpiCards from '@/components/KpiCards';
import StravaConnect from '@/components/StravaConnect';

export default function DashboardPage() {
  return (
    <section className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <KpiCards />
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-2">Integrations</h2>
        <StravaConnect />
      </div>
    </section>
  );
}