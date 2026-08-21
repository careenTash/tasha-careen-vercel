import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const connectDerivSchema = z.object({
  apiToken: z.string().min(1),
});

export const tradeSchema = z.object({
  symbol: z.string().min(1),
  contractType: z.enum(['CALL', 'PUT', 'MULTUP', 'MULTDOWN']),
  amount: z.number().positive().max(10000),
  duration: z.number().int().positive(),
  durationUnit: z.enum(['t', 's', 'm', 'h', 'd']),
  basis: z.enum(['stake', 'payout']),
});
