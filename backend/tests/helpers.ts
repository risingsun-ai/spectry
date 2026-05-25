// @ts-nocheck
import { jest } from '@jest/globals';
import { prisma } from './__mocks__/generated-prisma-client';

function resetMockDelegate(delegate) {
  for (const key of Object.keys(delegate)) {
    if (jest.isMockFunction(delegate[key])) {
      delegate[key].mockReset();
      delegate[key].mockResolvedValue(undefined);
    }
  }
  delegate.findUnique.mockResolvedValue(null);
  delegate.findFirst.mockResolvedValue(null);
  delegate.findMany.mockResolvedValue([]);
  delegate.create.mockResolvedValue({});
  delegate.update.mockResolvedValue({});
  delegate.updateMany.mockResolvedValue({ count: 0 });
  delegate.upsert.mockResolvedValue({});
  delegate.delete.mockResolvedValue({});
  delegate.deleteMany.mockResolvedValue({ count: 0 });
  delegate.count.mockResolvedValue(0);
  delegate.aggregate.mockResolvedValue({});
  delegate.groupBy.mockResolvedValue([]);
}

export function resetAllMocks() {
  for (const key of Object.keys(prisma)) {
    const val = prisma[key];
    if (val && typeof val === 'object' && val.findUnique) {
      resetMockDelegate(val);
    }
  }
  prisma.$transaction.mockReset();
  prisma.$transaction.mockImplementation(async (fn) => {
    if (typeof fn === 'function') return fn(prisma);
    return Promise.resolve([]);
  });
  prisma.$queryRaw.mockReset().mockResolvedValue([]);
  prisma.$executeRaw.mockReset().mockResolvedValue(0);
  prisma.$connect.mockReset().mockResolvedValue(undefined);
  prisma.$disconnect.mockReset().mockResolvedValue(undefined);
}

export { prisma };

export const mockUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  email: 'test@example.com',
  name: 'Test User',
  role: 'user',
  subscriptionTier: 'none',
  passwordHash: '$2a$12$LJ3m4ys3Lz.MuE9k8Noube0Ibgchm/7VGq8J3m4ys3Lz.MuE9k8NOu',
  image: null,
  deletedAt: null,
};

export const mockAdminUser = {
  ...mockUser,
  id: '550e8400-e29b-41d4-a716-446655440001',
  email: 'admin@example.com',
  name: 'Admin User',
  role: 'admin',
};
