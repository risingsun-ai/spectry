import { prisma } from '../../prisma/client';

export async function listActiveAds(placement?: string, userTier?: string) {
  if (userTier === 'premium') {
    return { ads: [] };
  }

  const where: Record<string, unknown> = {
    active: true,
    startDate: { lte: new Date() },
    OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
  };

  if (placement) {
    where.placement = placement;
  }

  const ads = await prisma.ad.findMany({
    where,
    select: {
      id: true,
      title: true,
      imageUrl: true,
      linkUrl: true,
      placement: true,
    },
  });

  return { ads };
}
