import './globals.css';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CurrentClientProvider } from '@/components/current-client';
import dynamic from 'next/dynamic';

const CurrentClientChip = dynamic(() => import('@/components/CurrentClientChip'), { ssr: false });

export const metadata = { title: 'PhD Coach — Demo' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100">
        <CurrentClientProvider>
          <CurrentClientChip />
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
                <Link href="/debug/db" className="block hover:text-white">Debug DB</Link>
                <Link href="/images" className="block hover:text-white">Images (AI)</Link>
              </nav>
            </aside>
            <main className="col-span-12 md:col-span-9 lg:col-span-10 p-6">
              {children}
            </main>
          </div>
        </CurrentClientProvider>
      </body>
    </html>
  );
}
