'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  href: string;
  label: string;
}

const nav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/workout', label: 'Workout' },
  { href: '/adjust', label: 'Adjust' },
  { href: '/diet', label: 'Diet' },
  { href: '/progress', label: 'Progress' },
  { href: '/settings', label: 'Settings' },
  { href: '/strava', label: 'Strava' }
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-56 bg-zinc-800 border-r border-zinc-700 p-4 flex flex-col">
      <div className="text-lg font-bold mb-4">Alex x PhD Coach</div>
      <nav className="flex-1 space-y-1">
        {nav.map(item => {
          const active = path === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded px-3 py-2 ${active ? 'bg-zinc-700' : 'hover:bg-zinc-700'}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}