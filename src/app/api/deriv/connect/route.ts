import { NextRequest, NextResponse } from 'next/server';
import { getDerivClient } from '@/lib/deriv-ws';
import { setDerivToken } from '@/lib/deriv-session';
import { requireAuth } from '@/lib/server-auth';
import { connectDerivSchema } from '@/lib/validate';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const body = await req.json();
    const parsed = connectDerivSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const { apiToken } = parsed.data;
    const client = getDerivClient(apiToken);
    await client.connect(apiToken);
    const balance = await client.getBalance();

    setDerivToken(auth.sessionToken, apiToken);

    return NextResponse.json({ connected: true, balance });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Connection failed';
    const status = message === 'Unauthorized' || message === 'Session expired' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
