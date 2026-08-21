'use client';

import { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';

interface PriceData {
  symbol: string;
  quote?: number;
  epoch?: number;
  error?: string;
}

export default function PricesPanel() {
  const { jwtToken } = useApp();
  const [prices, setPrices] = useState<PriceData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchPrices = useCallback(async () => {
    if (!jwtToken) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/deriv/prices', {
        headers: {
          Authorization: 'Bearer ' + jwtToken,
        },
      });

      const data = (await response.json()) as {
        prices?: PriceData[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch prices');
      }

      setPrices(data.prices ?? []);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Failed to fetch prices');
    } finally {
      setLoading(false);
    }
  }, [jwtToken]);

  useEffect(() => {
    void fetchPrices();
    const interval = setInterval(() => {
      void fetchPrices();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchPrices]);

  return (
    <div className="rounded-2xl border border-gray-700 bg-gray-900 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Live Prices</h2>
        <div className="flex items-center gap-2">
          {loading ? <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" /> : null}
          <button onClick={() => void fetchPrices()} className="text-xs text-gray-400 hover:text-white">
            Refresh
          </button>
        </div>
      </div>

      {error ? <p className="mb-3 text-sm text-red-400">{error}</p> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {prices.length === 0 && !loading ? (
          <p className="col-span-full py-4 text-center text-gray-500">No price data</p>
        ) : null}

        {prices.map((price) => (
          <div
            key={price.symbol}
            className="rounded-xl border border-gray-700 bg-gray-800 p-3 transition-colors hover:border-green-600"
          >
            <div className="text-xs font-medium text-gray-400">{price.symbol}</div>
            {price.error ? (
              <div className="mt-1 text-xs text-red-400">Unavailable</div>
            ) : (
              <div className="mt-1 text-sm font-medium text-white">
                {typeof price.quote === 'number' ? price.quote.toFixed(4) : '—'}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
