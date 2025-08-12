'use client';

export default function StravaConnect() {
  const connect = () => {
    // redirect to our OAuth start route; this path is relative
    window.location.href = '/api/strava/oauth/start';
  };

  return (
    <button onClick={connect} className="px-4 py-2 rounded bg-orange-600 hover:bg-orange-500 text-white">
      Connect Strava
    </button>
  );
}