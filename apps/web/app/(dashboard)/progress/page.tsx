'use client';

import { useState, useEffect } from 'react';

export default function ProgressPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/tools/mockProgress');
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <section className="p-6">
      <h1 className="text-2xl font-bold">Progress</h1>
      <p className="mt-4">This page is a placeholder. Implement charts using Chart.js or a similar library.</p>
      {data && (
        <pre className="bg-zinc-800 p-4 rounded overflow-auto text-xs mt-4">{JSON.stringify(data, null, 2)}</pre>
      )}
    </section>
  );
}