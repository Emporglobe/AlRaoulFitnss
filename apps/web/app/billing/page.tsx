'use client';
import { useEffect, useState } from 'react';

export default function BillingPage(){
  const [prices, setPrices] = useState<any[]>([]);
  useEffect(()=>{ fetch('/api/stripe/products').then(r=>r.json()).then(j=>setPrices(j.prices||[])); },[]);

  async function checkout(priceId: string){
    const email = prompt('Enter your email for receipt & customer record:');
    if(!email) return;
    const r = await fetch('/api/stripe/create-checkout', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ priceId, email }) });
    const j = await r.json();
    if (j.url) window.location.href = j.url;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Billing</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {prices.map((p:any)=>(
          <div key={p.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div className="font-semibold">{p.product?.name || 'Plan'}</div>
            <div className="text-slate-400 text-sm">{p.nickname || p.id}</div>
            <div className="text-xl font-bold my-2">{(p.unit_amount||0)/100} {p.currency?.toUpperCase()}</div>
            <button onClick={()=>checkout(p.id)} className="bg-blue-600 rounded px-3 py-2">Subscribe</button>
          </div>
        ))}
      </div>
    </div>
  );
}
