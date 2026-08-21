'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';

const CONTRACT_TYPES = [
  { value: 'CALL', label: 'Rise (CALL)' },
  { value: 'PUT', label: 'Fall (PUT)' },
  { value: 'MULTUP', label: 'Multiplier Up' },
  { value: 'MULTDOWN', label: 'Multiplier Down' },
] as const;

const SYMBOLS = ['R_10', 'R_25', 'R_50', 'R_75', 'R_100'] as const;

export default function TradeTicket() {
  const { jwtToken, isConnected } = useApp();
  const [symbol, setSymbol] = useState<(typeof SYMBOLS)[number]>('R_100');
  const [contractType, setContractType] = useState<(typeof CONTRACT_TYPES)[number]['value']>('CALL');
  const [amount, setAmount] = useState('10');
  const [duration, setDuration] = useState('5');
  const [durationUnit, setDurationUnit] = useState<'t' | 's' | 'm' | 'h' | 'd'>('t');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleTrade = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/deriv/trade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + jwtToken,
        },
        body: JSON.stringify({
          symbol,
          contractType,
          amount: Number.parseFloat(amount),
          duration: Number.parseInt(duration, 10),
          durationUnit,
          basis: 'stake',
        }),
      });

      const data = (await response.json()) as {
        trade?: { contract_id?: string | number };
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Trade failed');
      }

      setResult(`Trade placed! Contract ID: ${data.trade?.contract_id || 'N/A'}`);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Trade failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-700 bg-gray-900 p-4">
      <h2 className="mb-4 text-lg font-bold text-white">Place Trade</h2>
      <form onSubmit={handleTrade} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-gray-400">Symbol</label>
            <select
              value={symbol}
              onChange={(event) => setSymbol(event.target.value as (typeof SYMBOLS)[number])}
              className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-white focus:border-green-500 focus:outline-none"
            >
              {SYMBOLS.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-400">Contract Type</label>
            <select
              value={contractType}
              onChange={(event) =>
                setContractType(event.target.value as (typeof CONTRACT_TYPES)[number]['value'])
              }
              className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-white focus:border-green-500 focus:outline-none"
            >
              {CONTRACT_TYPES.map((contract) => (
                <option key={contract.value} value={contract.value}>
                  {contract.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-gray-400">Stake (USD)</label>
            <input
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              min="1"
              max="10000"
              step="0.01"
              className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-white focus:border-green-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-400">Duration</label>
            <div className="flex gap-1">
              <input
                type="number"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                min="1"
                className="flex-1 rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-white focus:border-green-500 focus:outline-none"
              />
              <select
                value={durationUnit}
                onChange={(event) =>
                  setDurationUnit(event.target.value as 't' | 's' | 'm' | 'h' | 'd')
                }
                className="rounded-lg border border-gray-600 bg-gray-800 px-2 py-2 text-sm text-white focus:border-green-500 focus:outline-none"
              >
                <option value="t">Ticks</option>
                <option value="s">Secs</option>
                <option value="m">Mins</option>
                <option value="h">Hrs</option>
                <option value="d">Days</option>
              </select>
            </div>
          </div>
        </div>

        {result ? (
          <p className="rounded-lg bg-green-900/20 px-3 py-2 text-sm text-green-400">{result}</p>
        ) : null}
        {error ? (
          <p className="rounded-lg bg-red-900/20 px-3 py-2 text-sm text-red-400">{error}</p>
        ) : null}

        <button
          type="submit"
          disabled={loading || !jwtToken || !isConnected}
          className="w-full rounded-lg bg-green-600 py-3 font-semibold text-white transition-colors hover:bg-green-500 disabled:bg-gray-700"
        >
          {loading ? 'Placing Trade...' : 'Place Trade'}
        </button>
        {!isConnected ? (
          <p className="text-center text-xs text-gray-500">Connect your Deriv account first</p>
        ) : null}
      </form>
    </div>
  );
}
