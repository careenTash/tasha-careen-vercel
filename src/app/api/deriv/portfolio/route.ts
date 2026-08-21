import { NextRequest, NextResponse } from 'next/server';
import { getDerivClient } from '@/lib/deriv-ws';
import { getDerivToken } from '@/lib/deriv-session';
import { requireAuth } from '@/lib/server-auth';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const apiToken = getDerivToken(auth.sessionToken);

    if (!apiToken) {
      return NextResponse.json({ error: 'Deriv account not connected' }, { status: 400 });
    }

    const client = getDerivClient(apiToken);
    await client.connect(apiToken);

    const [portfolio, profitTable, balance] = await Promise.all([
      client.getPortfolio(),
      client.getProfitTable(25),
      client.getBalance(),
    ]);

    return NextResponse.json({ portfolio, profitTable, balance });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to get portfolio';
    const status = message === 'Unauthorized' || message === 'Session expired' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
