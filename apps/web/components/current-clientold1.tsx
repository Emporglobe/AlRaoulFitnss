'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Client = { id: string; full_name: string; email?: string | null; goal?: string | null };

type Ctx = {
  current: Client | null;
  list: Client[];
  setById: (id: string) => void;
};

const Ctx = createContext<Ctx>({ current: null, list: [], setById: () => {} });

export function CurrentClientProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Client[]>([]);
  const [current, setCurrent] = useState<Client | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('clients')
        .select('id, full_name, email, goal')
        .order('created_at', { ascending: false })
        .limit(200);
      const rows = data || [];
      setList(rows);
      const saved = localStorage.getItem('currentClientId');
      const found = rows.find(r => r.id === saved) || rows[0] || null;
      if (found) {
        setCurrent(found);
        localStorage.setItem('currentClientId', found.id);
      }
    })();
  }, []);

  function setById(id: string) {
    const found = list.find(x => x.id === id) || null;
    setCurrent(found);
    if (found) localStorage.setItem('currentClientId', found.id);
  }

  return <Ctx.Provider value={{ current, list, setById }}>{children}</Ctx.Provider>;
}

export function useCurrentClient() {
  return useContext(Ctx);
}
