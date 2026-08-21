import { NextRequest, NextResponse } from 'next/server';
import { getDerivClient } from '@/lib/deriv-ws';
import { getDerivToken } from '@/lib/deriv-session';
import { requireAuth } from '@/lib/server-auth';

const SYMBOLS = ['R_10', 'R_25', 'R_50', 'R_75', 'R_100', 'RDBEAR', 'RDBULL'];

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const apiToken = getDerivToken(auth.sessionToken);

    if (!apiToken) {
      return NextResponse.json({ error: 'Deriv account not connected' }, { status: 400 });
    }

    const client = getDerivClient(apiToken);
    await client.connect(apiToken);

    const results = await Promise.allSettled(
      SYMBOLS.map(async (symbol) => {
        const response = await client.send({ ticks: symbol });
        return {
          symbol,
          ...((response.tick as Record<string, unknown> | undefined) ?? {}),
        };
      }),
    );

    const prices = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      }

      return { symbol: SYMBOLS[index], error: 'unavailable' };
    });

    return NextResponse.json({ prices });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to get prices';
    const status = message === 'Unauthorized' || message === 'Session expired' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
