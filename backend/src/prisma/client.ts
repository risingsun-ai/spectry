import { env } from '../config/env';
import { logger } from '../utils/logger';

import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

const isTestEnv = process.env.NODE_ENV === 'test';

function createRealPrisma() {
  const adapter = new PrismaPg({ connectionString: env.database.url });
  const client = new PrismaClient({
    adapter,
    log: [
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'warn' },
    ],
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (client as any).$on('error', (e: { message: string }) => {
    logger.error('Prisma error', { message: e.message });
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (client as any).$on('warn', (e: { message: string }) => {
    logger.warn('Prisma warning', { message: e.message });
  });

  return client;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let prisma: any;

if (isTestEnv) {
  // In test env, the moduleNameMapper redirects @prisma/adapter-pg and
  // ../../generated/prisma/client to mocks. We still need a shared prisma
  // instance that test files can spy on. That is provided by the mock's
  // PrismaClient constructor (which returns the singleton `prisma` object).
  const MockPrismaClient = PrismaClient as any;
  prisma = new MockPrismaClient();
} else {
  prisma = createRealPrisma();
}

export { prisma };
