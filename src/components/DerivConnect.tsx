'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';

export default function DerivConnect() {
  const { jwtToken, connectDeriv, setBalance } = useApp();
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConnect = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/deriv/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + jwtToken,
        },
        body: JSON.stringify({ apiToken: token }),
      });

      const data = (await response.json()) as {
        connected?: boolean;
        balance?: Record<string, unknown>;
        error?: string;
      };

      if (!response.ok || !data.connected) {
        throw new Error(data.error || 'Connection failed');
      }

      connectDeriv();
      setBalance(data.balance ?? null);
      setToken('');
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Connection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6">
      <h2 className="mb-2 text-xl font-bold text-green-400">Connect Deriv Account</h2>
      <p className="mb-4 text-sm text-gray-400">
        Get your API token from{' '}
        <a
          href="https://app.deriv.com/account/api-token"
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-400 underline"
        >
          Deriv API Settings
        </a>
        . Your token is sent to the server for the active session and never reused from the browser.
      </p>
      <div className="mb-4 rounded-lg border border-yellow-700 bg-yellow-900/30 p-3 text-sm text-yellow-300">
        ⚠️ Use a <strong>Demo account token</strong> for testing. Real money is at risk on live accounts.
      </div>
      <form onSubmit={handleConnect} className="space-y-3">
        <input
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          required
          placeholder="Enter your Deriv API token"
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-2 text-white focus:border-green-500 focus:outline-none"
        />
        {error ? <p className="text-sm text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={loading || !jwtToken}
          className="w-full rounded-lg bg-green-600 py-2.5 font-semibold text-white transition-colors hover:bg-green-500 disabled:bg-gray-700"
        >
          {loading ? 'Connecting...' : 'Connect Account'}
        </button>
      </form>
    </div>
  );
}
