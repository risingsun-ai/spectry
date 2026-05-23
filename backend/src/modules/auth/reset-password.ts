import crypto from 'crypto';
import { prisma } from '../../prisma/client';

export async function createPasswordResetToken(userId: string): Promise<{ token: string }> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.verificationToken.upsert({
    where: { identifier_token: { identifier: user.email, token: hashedToken } },
    update: { token: hashedToken, expires },
    create: { identifier: user.email, token: hashedToken, expires },
  });

  return { token: rawToken };
}

export async function verifyPasswordResetToken(token: string): Promise<string | null> {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const record = await prisma.verificationToken.findUnique({
    where: { token: hashedToken },
  });

  if (!record || record.expires < new Date()) {
    return null;
  }

  return record.identifier;
}
