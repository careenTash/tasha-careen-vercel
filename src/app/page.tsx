'use client';

import AuthForm from '@/components/AuthForm';
import DerivConnect from '@/components/DerivConnect';
import Navbar from '@/components/Navbar';
import Portfolio from '@/components/Portfolio';
import PricesPanel from '@/components/PricesPanel';
import TradeTicket from '@/components/TradeTicket';
import { useApp } from '@/context/AppContext';

export default function Home() {
  const { user, isConnected } = useApp();

  if (!user) {
    return (
      <main className="min-h-screen bg-gray-950 px-4">
        <AuthForm />
      </main>
    );
  }

  if (!isConnected) {
    return (
      <main className="min-h-screen bg-gray-950 px-4">
        <Navbar />
        <DerivConnect />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        <h1 className="text-2xl font-bold text-white">Trading Dashboard</h1>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <PricesPanel />
            <Portfolio />
          </div>
          <div>
            <TradeTicket />
          </div>
        </div>
      </div>
    </main>
  );
}
