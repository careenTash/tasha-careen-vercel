import jwt, { type SignOptions } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-in-production';
const JWT_EXPIRES_IN: SignOptions['expiresIn'] = '7d';
const JWT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface JWTPayload {
  userId: string;
  email: string;
  sessionId?: string;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}

export function getTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  return authHeader.slice(7);
}

export function getTokenExpiryDate() {
  return new Date(Date.now() + JWT_MAX_AGE_MS);
}
