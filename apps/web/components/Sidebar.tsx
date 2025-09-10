'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/workout',   label: 'Workout Builder' },
  { href: '/adjust',    label: 'Adjust/Recovery' },
  { href: '/diet',      label: 'Diet Analysis' },
  { href: '/progress',  label: 'Progress' },
  { href: '/settings',  label: 'Settings' },
  { href: '/strava',    label: 'Strava' },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <div className="brand">PhD Coach — Demo</div>
      <nav aria-label="Sidebar">
        {items.map((it) => {
          // Grupările de tip (dashboard) nu apar în URL, deci startsWith funcționează
          const active = pathname?.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`nav-btn ${active ? 'active' : ''}`}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>
      <div style={{ marginTop: 'auto' }}>
        <button className="nav-btn" onClick={() => alert('Sample client loaded (demo).')}>
          Load Sample Client
        </button>
      </div>
    </aside>
  );
}
