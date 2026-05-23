import { prisma } from '../../prisma/client';
import { logger } from '../../utils/logger';
import { Prisma } from '@prisma/client';

export async function updateSubscriptionFromWebhook(
  stripeSubscriptionId: string,
  tier: string,
  status: string,
  userId: string,
): Promise<void> {
  const tierMap: Record<string, string> = {
    basic: 'basic',
    standard: 'standard',
    premium: 'premium',
  };

  const mappedTier = tierMap[tier] || 'none';

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.subscription.upsert({
      where: { stripeSubscriptionId },
      update: { status: status as never, tier: mappedTier as never },
      create: {
        userId,
        tier: mappedTier as never,
        status: status as never,
        stripeSubscriptionId,
        startDate: new Date(),
      },
    });

    await tx.user.update({
      where: { id: userId },
      data: { subscriptionTier: mappedTier as never },
    });
  });

  logger.info('Subscription updated from webhook', { userId, tier: mappedTier, status });
}

export async function deleteSubscriptionFromWebhook(
  stripeSubscriptionId: string,
  userId: string,
): Promise<void> {
  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.subscription.updateMany({
      where: { stripeSubscriptionId },
      data: { status: 'canceled' as never, endDate: new Date() },
    });

    await tx.user.update({
      where: { id: userId },
      data: { subscriptionTier: 'none' as never },
    });
  });

  logger.info('Subscription deleted from webhook', { userId, stripeSubscriptionId });
}
