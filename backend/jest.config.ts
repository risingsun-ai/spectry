import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@config/(.*)$': '<rootDir>/src/config/$1',
    '^@modules/(.*)$': '<rootDir>/src/modules/$1',
    '^@middleware/(.*)$': '<rootDir>/src/middleware/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@prisma/adapter-pg$': '<rootDir>/tests/__mocks__/prisma-adapter-pg.ts',
    '^@prisma/client$': '<rootDir>/tests/__mocks__/generated-prisma-client.ts',
    '^generated/prisma/(client)$': '<rootDir>/tests/__mocks__/generated-prisma-client.ts',
    '^\\.\\./\\.\\./generated/prisma/client$': '<rootDir>/tests/__mocks__/generated-prisma-client.ts',
    '^stripe$': '<rootDir>/tests/__mocks__/stripe.ts',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  setupFiles: ['<rootDir>/tests/setup.ts'],
};

export default config;
