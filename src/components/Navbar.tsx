'use client';

import { useApp } from '@/context/AppContext';

export default function Navbar() {
  const { user, logout, isConnected, balance } = useApp();
  const balanceData = balance as { balance?: number; currency?: string } | null;

  return (
    <nav className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-800 bg-gray-900 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-green-400">📈 Deriv</span>
        <span className="hidden text-sm text-gray-400 sm:block">Trading Dashboard</span>
      </div>
      <div className="flex items-center gap-4">
        {isConnected ? (
          <span className="hidden rounded-full bg-green-900/30 px-2 py-1 text-xs text-green-400 sm:block">
            ● Live
          </span>
        ) : null}
        {typeof balanceData?.balance === 'number' ? (
          <span className="font-mono text-sm text-white">
            {String(balanceData.currency ?? 'USD')} {balanceData.balance.toFixed(2)}
          </span>
        ) : null}
        {user ? (
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-gray-400 sm:block">{user.email}</span>
            <button
              onClick={logout}
              className="rounded-lg bg-gray-800 px-3 py-1.5 text-xs text-red-400 hover:text-red-300"
            >
              Logout
            </button>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
