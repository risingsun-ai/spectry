// @ts-nocheck
import { jest } from '@jest/globals';

function createMockDelegate() {
  return {
    findUnique: jest.fn().mockResolvedValue(null),
    findFirst: jest.fn().mockResolvedValue(null),
    findMany: jest.fn().mockResolvedValue([]),
    create: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    updateMany: jest.fn().mockResolvedValue({ count: 0 }),
    upsert: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
    count: jest.fn().mockResolvedValue(0),
    aggregate: jest.fn().mockResolvedValue({}),
    groupBy: jest.fn().mockResolvedValue([]),
  };
}

const prisma = {
  user: createMockDelegate(),
  subscription: createMockDelegate(),
  stripeCustomer: createMockDelegate(),
  payment: createMockDelegate(),
  post: createMockDelegate(),
  category: createMockDelegate(),
  comment: createMockDelegate(),
  donation: createMockDelegate(),
  ad: createMockDelegate(),
  webhookEvent: createMockDelegate(),
  account: createMockDelegate(),
  session: createMockDelegate(),
  verificationToken: createMockDelegate(),

  $transaction: jest.fn().mockImplementation(async (fn) => {
    if (typeof fn === 'function') {
      return fn(prisma);
    }
    return Promise.resolve([]);
  }),
  $queryRaw: jest.fn().mockResolvedValue([]),
  $executeRaw: jest.fn().mockResolvedValue(0),
  $connect: jest.fn().mockResolvedValue(undefined),
  $disconnect: jest.fn().mockResolvedValue(undefined),
  $on: jest.fn(),
  $use: jest.fn(),
  $extends: jest.fn().mockReturnValue(this),
};

export { prisma };
