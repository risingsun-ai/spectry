// @ts-nocheck
import { jest } from '@jest/globals';

function createMockDelegate(defaults = {}) {
  return {
    findUnique: jest.fn().mockResolvedValue(defaults.findUnique ?? null),
    findFirst: jest.fn().mockResolvedValue(defaults.findFirst ?? null),
    findMany: jest.fn().mockResolvedValue(defaults.findMany ?? []),
    create: jest.fn().mockResolvedValue(defaults.create ?? {}),
    update: jest.fn().mockResolvedValue(defaults.update ?? {}),
    updateMany: jest.fn().mockResolvedValue(defaults.updateMany ?? { count: 0 }),
    upsert: jest.fn().mockResolvedValue(defaults.upsert ?? {}),
    delete: jest.fn().mockResolvedValue(defaults.delete ?? {}),
    deleteMany: jest.fn().mockResolvedValue(defaults.deleteMany ?? { count: 0 }),
    count: jest.fn().mockResolvedValue(defaults.count ?? 0),
    aggregate: jest.fn().mockResolvedValue(defaults.aggregate ?? {}),
    groupBy: jest.fn().mockResolvedValue(defaults.groupBy ?? []),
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
  $extends: jest.fn().mockReturnThis(),
};

export { prisma };

export class PrismaClient {
  constructor() {
    return prisma;
  }
}

export const Prisma = {
  TransactionClient: class {},
  InputJsonValue: undefined,
  JsonNullValueInput: undefined,
};

export type User = Record<string, unknown>;
export type Subscription = Record<string, unknown>;
export type StripeCustomer = Record<string, unknown>;
export type Payment = Record<string, unknown>;
export type Post = Record<string, unknown>;
export type Category = Record<string, unknown>;
export type Comment = Record<string, unknown>;
export type Donation = Record<string, unknown>;
export type Ad = Record<string, unknown>;
export type WebhookEvent = Record<string, unknown>;
export type Account = Record<string, unknown>;
export type Session = Record<string, unknown>;
export type VerificationToken = Record<string, unknown>;
