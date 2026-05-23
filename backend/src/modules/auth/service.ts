import jwt, { SignOptions } from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { hash, compare } from 'bcryptjs';
import { env } from '../../config/env';

export interface TokenPayload {
  sub: string;
  email: string;
  role: string;
  subscriptionTier: string;
}

export function generateToken(payload: TokenPayload): string {
  const options: SignOptions = { expiresIn: env.jwt.expiresIn as StringValue };
  return jwt.sign(payload, env.jwt.secret, options);
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwt.secret) as TokenPayload;
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return compare(password, hash);
}
