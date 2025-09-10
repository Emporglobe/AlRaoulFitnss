// Pricing page: show subscription options and initiate a Stripe checkout session.
"use client";
import { useState } from 'react';

interface Plan {
  id: string;
  name: string;
  price: string;
  description: string;
}

const plans: Plan[] = [
  { id: 'starter', name: 'Starter', price: '$0', description: 'Free plan with limited features.' },
  { id: 'coach', name: 'Coach', price: '$9/mo', description: 'Full access to workout builder and diet analysis.' },
  { id: 'pro', name: 'Pro', price: '$29/mo', description: 'Everything in Coach plus AI reports and Strava sync.' },
];

export default function Pricing() {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function checkout(planId: string) {
    setLoadingId(planId);
    try {
      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      const { url } = await res.json();
      if (url) {
        window.location.href = url;
      } else {
        alert('Checkout failed. Please set up Stripe keys.');
      }
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Pricing</h1>
      <div className="grid md:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div key={p.id} className="bg-slate-900 p-6 rounded-xl flex flex-col items-start">
            <div className="text-xl font-semibold mb-2">{p.name}</div>
            <div className="text-3xl font-bold mb-4">{p.price}</div>
            <div className="mb-4 text-slate-400">{p.description}</div>
            <button
              onClick={() => checkout(p.id)}
              disabled={!!loadingId}
              className="bg-blue-600 hover:bg-blue-500 text-white rounded px-4 py-2 mt-auto"
            >
              {loadingId === p.id ? 'Redirecting…' : 'Subscribe'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
