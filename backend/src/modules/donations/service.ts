import { prisma } from '../../prisma/client';

export async function createDonation(data: {
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  message?: string;
  isAnonymous: boolean;
  userId?: string;
}) {
  const donation = await prisma.donation.create({
    data: {
      donorName: data.donorName,
      donorEmail: data.donorEmail,
      amount: data.amount,
      currency: data.currency,
      message: data.message,
      isAnonymous: data.isAnonymous,
      userId: data.userId,
    },
    select: {
      id: true,
      donorName: true,
      amount: true,
      createdAt: true,
    },
  });

  return donation;
}

export async function listDonations(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;

  const [donations, total] = await Promise.all([
    prisma.donation.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.donation.count(),
  ]);

  return {
    donations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
