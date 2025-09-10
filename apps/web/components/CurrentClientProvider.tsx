'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export type Client = { id: string; full_name: string; email?: string | null; goal?: string | null };

type Ctx = {
  current: Client | null;
  list: Client[];
  setById: (id: string) => Promise<void>;
};

const CurrentClientCtx = createContext<Ctx>({
  current: null,
  list: [],
  setById: async () => {},
});

export function CurrentClientProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<Client | null>(null);
  const [list, setList] = useState<Client[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('clients')
        .select('id,full_name,email,goal')
        .order('created_at', { ascending: false })
        .limit(100);

      const rows = data || [];
      setList(rows);

      const saved = typeof window !== 'undefined' ? localStorage.getItem('currentClientId') : null;
      const pick = rows.find(r => r.id === saved) || rows[0] || null;
      if (pick) {
        setCurrent(pick);
        localStorage.setItem('currentClientId', pick.id);
        localStorage.setItem('currentClientName', pick.full_name || '');
      }
    })();
  }, []);

  async function setById(id: string) {
    const found = list.find(x => x.id === id);
    if (found) {
      setCurrent(found);
      localStorage.setItem('currentClientId', found.id);
      localStorage.setItem('currentClientName', found.full_name || '');
      return;
    }
    const { data } = await supabase
      .from('clients')
      .select('id,full_name,email,goal')
      .eq('id', id)
      .single();
    if (data) {
      setCurrent(data);
      localStorage.setItem('currentClientId', data.id);
      localStorage.setItem('currentClientName', data.full_name || '');
    }
  }

  return (
    <CurrentClientCtx.Provider value={{ current, list, setById }}>
      {children}
    </CurrentClientCtx.Provider>
  );
}

export function useCurrentClient() {
  return useContext(CurrentClientCtx);
}
