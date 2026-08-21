import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { getDerivClient } from '@/lib/deriv-ws';
import { getDerivToken } from '@/lib/deriv-session';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/server-auth';
import { tradeSchema } from '@/lib/validate';

function toNumber(value: unknown) {
  return typeof value === 'number' ? value : undefined;
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const body = await req.json();
    const parsed = tradeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid trade parameters', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const apiToken = getDerivToken(auth.sessionToken);
    if (!apiToken) {
      return NextResponse.json({ error: 'Deriv account not connected' }, { status: 400 });
    }

    const client = getDerivClient(apiToken);
    await client.connect(apiToken);
    const result = await client.buyContract(parsed.data);

    await prisma.trade.create({
      data: {
        userId: auth.userId,
        derivTradeId: typeof result.contract_id === 'string' || typeof result.contract_id === 'number'
          ? String(result.contract_id)
          : null,
        symbol: parsed.data.symbol,
        tradeType: parsed.data.contractType,
        amount: parsed.data.amount,
        entryPrice: toNumber(result.buy_price),
        status: 'open',
        metadata: result as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ success: true, trade: result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Trade failed';
    const status = message === 'Unauthorized' || message === 'Session expired' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
