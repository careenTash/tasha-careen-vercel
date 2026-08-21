'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';

interface Contract {
  contract_id?: string | number;
  contract_type?: string;
  symbol?: string;
  buy_price?: number;
  profit?: number;
}

interface ProfitEntry {
  transaction_id?: string | number;
  contract_type?: string;
  shortcode?: string;
  profit?: number;
}

interface Balance {
  balance?: number;
  currency?: string;
}

export default function Portfolio() {
  const { jwtToken, isConnected, setBalance: setAppBalance } = useApp();
  const [portfolio, setPortfolio] = useState<Contract[]>([]);
  const [profitTable, setProfitTable] = useState<ProfitEntry[]>([]);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'open' | 'closed'>('open');

  const fetchPortfolio = useCallback(async () => {
    if (!jwtToken || !isConnected) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/deriv/portfolio', {
        headers: {
          Authorization: 'Bearer ' + jwtToken,
        },
      });

      const data = (await response.json()) as {
        portfolio?: Contract[];
        profitTable?: ProfitEntry[];
        balance?: Balance;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch portfolio');
      }

      setPortfolio(data.portfolio ?? []);
      setProfitTable(data.profitTable ?? []);
      setBalance(data.balance ?? null);
      setAppBalance((data.balance ?? null) as Record<string, unknown> | null);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Failed to fetch portfolio');
    } finally {
      setLoading(false);
    }
  }, [isConnected, jwtToken, setAppBalance]);

  useEffect(() => {
    void fetchPortfolio();
    const interval = setInterval(() => {
      void fetchPortfolio();
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchPortfolio]);

  const totalPnl = useMemo(
    () => profitTable.reduce((sum, trade) => sum + (trade.profit || 0), 0),
    [profitTable],
  );
  const openProfit = useMemo(
    () => portfolio.reduce((sum, contract) => sum + (contract.profit || 0), 0),
    [portfolio],
  );

  return (
    <div className="space-y-4 rounded-2xl border border-gray-700 bg-gray-900 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-gray-800 p-3 text-center">
          <div className="text-xs text-gray-400">Balance</div>
          <div className="text-lg font-bold text-white">
            {typeof balance?.balance === 'number' ? balance.balance.toFixed(2) : '—'}{' '}
            <span className="text-xs text-gray-400">{balance?.currency ?? ''}</span>
          </div>
        </div>
        <div className="rounded-xl bg-gray-800 p-3 text-center">
          <div className="text-xs text-gray-400">Open P&amp;L</div>
          <div className={`text-lg font-bold ${openProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {openProfit.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl bg-gray-800 p-3 text-center">
          <div className="text-xs text-gray-400">Total P&amp;L</div>
          <div className={`text-lg font-bold ${totalPnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {totalPnl.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="flex overflow-hidden rounded-lg border border-gray-700">
        <button
          onClick={() => setTab('open')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            tab === 'open' ? 'bg-green-700 text-white' : 'bg-gray-800 text-gray-400'
          }`}
        >
          Open ({portfolio.length})
        </button>
        <button
          onClick={() => setTab('closed')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            tab === 'closed' ? 'bg-green-700 text-white' : 'bg-gray-800 text-gray-400'
          }`}
        >
          History ({profitTable.length})
        </button>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      {loading && portfolio.length === 0 ? (
        <div className="py-8 text-center text-gray-500">Loading...</div>
      ) : null}

      {tab === 'open' ? (
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {portfolio.length === 0 && !loading ? (
            <p className="py-4 text-center text-gray-500">No open positions</p>
          ) : null}
          {portfolio.map((contract, index) => (
            <div
              key={contract.contract_id ?? index}
              className="flex items-center justify-between rounded-lg bg-gray-800 px-3 py-2 text-sm"
            >
              <div>
                <span className="font-medium text-white">{contract.symbol}</span>
                <span className="ml-2 text-xs text-gray-400">{contract.contract_type}</span>
              </div>
              <div className="text-right">
                <div className="text-gray-300">
                  Buy: {typeof contract.buy_price === 'number' ? contract.buy_price.toFixed(2) : '—'}
                </div>
                <div
                  className={
                    typeof contract.profit === 'number' && contract.profit >= 0
                      ? 'text-green-400'
                      : 'text-red-400'
                  }
                >
                  P&amp;L: {typeof contract.profit === 'number' ? contract.profit.toFixed(2) : '—'}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {profitTable.length === 0 && !loading ? (
            <p className="py-4 text-center text-gray-500">No trade history</p>
          ) : null}
          {profitTable.map((trade, index) => (
            <div
              key={trade.transaction_id ?? index}
              className="flex items-center justify-between rounded-lg bg-gray-800 px-3 py-2 text-sm"
            >
              <div>
                <span className="font-medium text-white">{trade.contract_type}</span>
                <div className="text-xs text-gray-400">{trade.shortcode}</div>
              </div>
              <div
                className={
                  typeof trade.profit === 'number' && trade.profit >= 0
                    ? 'text-green-400'
                    : 'text-red-400'
                }
              >
                {typeof trade.profit === 'number'
                  ? `${trade.profit >= 0 ? '+' : ''}${trade.profit.toFixed(2)}`
                  : '—'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
