'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export type ClientRow = {
  id: string;
  full_name: string;
  email?: string | null;
  goal?: string | null;
};

type Ctx = {
  current: ClientRow | null;
  list: ClientRow[];
  setById: (id: string) => void;
  refresh: () => Promise<void>;
};

const Ctx = createContext<Ctx>({
  current: null,
  list: [],
  setById: () => {},
  refresh: async () => {},
});

export function CurrentClientProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<ClientRow[]>([]);
  const [current, setCurrent] = useState<ClientRow | null>(null);

  async function refresh() {
    const { data } = await supabase.from('clients')
      .select('id, full_name, email, goal')
      .order('created_at', { ascending: false })
      .limit(100);
    const rows = data || [];
    setList(rows);
    const saved = localStorage.getItem('currentClientId');
    const pick = rows.find(r => r.id === saved) || rows[0] || null;
    if (pick) {
      setCurrent(pick);
      localStorage.setItem('currentClientId', pick.id);
      localStorage.setItem('currentClientName', pick.full_name || '');
    }
  }

  useEffect(() => { refresh(); }, []);

  function setById(id: string) {
    const found = list.find(c => c.id === id) || null;
    setCurrent(found);
    if (found) {
      localStorage.setItem('currentClientId', found.id);
      localStorage.setItem('currentClientName', found.full_name || '');
    }
  }

  return (
    <Ctx.Provider value={{ current, list, setById, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCurrentClient = () => useContext(Ctx);
