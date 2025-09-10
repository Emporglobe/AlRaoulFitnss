'use client';
import { useCurrentClient } from '@/components/current-client';

export default function CurrentClientChip() {
  const { current, list, setById } = useCurrentClient();

  return (
    <div className="fixed right-4 top-4 z-40 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2 shadow-lg">
      <span className="text-slate-400 text-xs">Current client</span>
      <select
        className="bg-slate-800 rounded px-2 py-1 text-sm"
        value={current?.id || ''}
        onChange={e => setById(e.target.value)}
      >
        {list.length === 0 && <option value="">(no clients)</option>}
        {list.map(c => (
          <option key={c.id} value={c.id}>{c.full_name}</option>
        ))}
      </select>
      {current?.full_name && <span className="text-xs text-slate-300">({current.full_name})</span>}
    </div>
  );
}
