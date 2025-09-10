// Sign-in page: email/password authentication with Supabase.
"use client";
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSignIn() {
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      router.push('/dashboard');
    }
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-bold mb-4">Sign In</h1>
      <div className="space-y-3">
        <input
          className="w-full bg-slate-900 rounded px-3 py-2"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full bg-slate-900 rounded px-3 py-2"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          onClick={handleSignIn}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 rounded px-4 py-2"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
        {error && <div className="text-red-500 text-sm">{error}</div>}
        <p className="text-sm text-slate-400">
          Don't have an account? <a href="/auth/sign-up" className="text-blue-400">Sign up</a>
        </p>
      </div>
    </div>
  );
}
