// Sign-up page: register a new user with email and password via Supabase.
"use client";
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSignUp() {
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      alert('Check your inbox for a confirmation email.');
      router.push('/dashboard');
    }
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-bold mb-4">Sign Up</h1>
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
          onClick={handleSignUp}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 rounded px-4 py-2"
        >
          {loading ? 'Creating account…' : 'Sign Up'}
        </button>
        {error && <div className="text-red-500 text-sm">{error}</div>}
        <p className="text-sm text-slate-400">
          Already have an account? <a href="/auth/sign-in" className="text-blue-400">Sign in</a>
        </p>
      </div>
    </div>
  );
}
