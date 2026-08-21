import { NextRequest } from 'next/server';
import { getTokenFromHeader, verifyToken } from '@/lib/auth';
import prisma from '@/lib/prisma';

export interface AuthContext {
  userId: string;
  email: string;
  sessionToken: string;
}

export async function requireAuth(req: NextRequest): Promise<AuthContext> {
  const authHeader = req.headers.get('authorization');
  const sessionToken = getTokenFromHeader(authHeader);

  if (!sessionToken) {
    throw new Error('Unauthorized');
  }

  const payload = verifyToken(sessionToken);
  const session = await prisma.session.findUnique({
    where: { token: sessionToken },
    select: { userId: true, expiresAt: true, user: { select: { email: true } } },
  });

  if (!session || session.expiresAt < new Date()) {
    throw new Error('Session expired');
  }

  if (session.userId !== payload.userId) {
    throw new Error('Unauthorized');
  }

  return {
    userId: payload.userId,
    email: session.user.email,
    sessionToken,
  };
}
