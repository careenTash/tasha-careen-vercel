import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { getTokenExpiryDate, signToken } from '@/lib/auth';
import { registerSchema } from '@/lib/validate';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        preferences: { create: {} },
      },
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      sessionId: randomUUID(),
    });

    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt: getTokenExpiryDate(),
      },
    });

    return NextResponse.json(
      {
        token,
        user: { id: user.id, email: user.email },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('[register]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
