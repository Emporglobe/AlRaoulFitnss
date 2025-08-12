import StravaConnect from '@/components/StravaConnect';

export default function StravaPage() {
  return (
    <section className="p-6">
      <h1 className="text-2xl font-bold">Strava Integration</h1>
      <p className="mt-2">Connect your Strava account to sync activities.</p>
      <div className="mt-4">
        <StravaConnect />
      </div>
    </section>
  );
}