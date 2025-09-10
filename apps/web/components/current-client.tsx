'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type ClientRow = { id: string; full_name: string; email?: string | null; goal?: string | null };

type Ctx = {
  current: ClientRow | null;
  list: ClientRow[];
  setById: (id: string) => void;
};

const Ctx = createContext<Ctx>({ current: null, list: [], setById: () => {} });

export function CurrentClientProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<ClientRow[]>([]);
  const [current, setCurrent] = useState<ClientRow | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('clients')
        .select('id, full_name, email, goal')
        .order('created_at', { ascending: false })
        .limit(200);
      const rows = data || [];
      setList(rows);
      const savedId = localStorage.getItem('currentClientId') || '';
      const pick = rows.find(r => r.id === savedId) || rows[0] || null;
      if (pick) {
        setCurrent(pick);
        localStorage.setItem('currentClientId', pick.id);
      }
    })();
  }, []);

  function setById(id: string) {
    const found = list.find((r) => r.id === id) || null;
    setCurrent(found);
    if (found) {
      localStorage.setItem('currentClientId', found.id);
      try {
        window.dispatchEvent(new StorageEvent('storage', { key: 'currentClientId', newValue: found.id }));
      } catch {}
    }
  }

  return <Ctx.Provider value={{ current, list, setById }}>{children}</Ctx.Provider>;
}

export function useCurrentClient() {
  return useContext(Ctx);
}
