import './globals.css';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CurrentClientProvider, useCurrentClient } from '@/components/current-client';

function ClientChip() {
  const { current, list, setById } = useCurrentClient();
  return (
    <div className="fixed right-4 top-4 z-40 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2">
      <span className="text-slate-400 text-xs">Current client</span>
      <select className="bg-slate-800 rounded px-2 py-1 text-sm"
        value={current?.id || ''}
        onChange={e => setById(e.target.value)}>
        {list.map(c => <option key={c.id} value={c.id}>{c.full_name}</option>)}
      </select>
      {current?.full_name && <span className="text-xs text-slate-300">({current.full_name})</span>}
    </div>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100">
        <CurrentClientProvider>
          <ClientChip />
          <div className="grid grid-cols-12 min-h-screen">
            <aside className="col-span-12 md:col-span-3 lg:col-span-2 border-r border-slate-800 p-4">
              <div className="text-xl font-bold mb-6">PhD Coach — Demo</div>
              <nav className="space-y-2 text-slate-300">
                <Link href="/dashboard" className="block hover:text-white">Dashboard</Link>
                <Link href="/coach" className="block hover:text-white">Coach</Link>
                <Link href="/workout" className="block hover:text-white">Workout Builder</Link>
                <Link href="/diet" className="block hover:text-white">Diet Analysis</Link>
                <Link href="/programs" className="block hover:text-white">Programs</Link>
                <Link href="/progress" className="block hover:text-white">Progress</Link>
                <Link href="/reports" className="block hover:text-white">Reports</Link>
                <Link href="/strava" className="block hover:text-white">Strava</Link>
                <Link href="/settings" className="block hover:text-white">Settings</Link>
                <Link href="/images" className="block hover:text-white">Images (AI)</Link>
                <Link href="/debug/db" className="block hover:text-white">Debug DB</Link>
              </nav>
            </aside>
            <main className="col-span-12 md:col-span-9 lg:col-span-10 p-6">{children}</main>
          </div>
        </CurrentClientProvider>
      </body>
    </html>
  );
}
