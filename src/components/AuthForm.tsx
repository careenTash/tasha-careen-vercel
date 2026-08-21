'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function AuthForm() {
  const { login } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as {
        token?: string;
        user?: { id: string; email: string };
        error?: string;
      };

      if (!response.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Authentication failed');
      }

      login(data.token, data.user);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-8 shadow-2xl shadow-black/30">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-green-400">Deriv Dashboard</h1>
        <p className="mt-2 text-gray-400">Secure trading platform</p>
      </div>

      <div className="mb-6 flex overflow-hidden rounded-lg border border-gray-700">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            mode === 'login'
              ? 'bg-green-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode('register')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            mode === 'register'
              ? 'bg-green-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          Register
        </button>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-gray-400">Email</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-2 text-white focus:border-green-500 focus:outline-none"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-400">Password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-2 text-white focus:border-green-500 focus:outline-none"
            placeholder="••••••••"
          />
        </div>

        {error ? (
          <p className="rounded-lg bg-red-900/30 px-3 py-2 text-sm text-red-400">{error}</p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-green-600 py-3 font-semibold text-white transition-colors hover:bg-green-500 disabled:bg-gray-700"
        >
          {loading ? 'Loading...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-gray-500">
        ⚠️ Always use a Deriv <strong>DEMO</strong> account for testing
      </p>
    </div>
  );
}
