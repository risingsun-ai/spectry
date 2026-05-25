// @ts-nocheck
import request from 'supertest';
import { app } from '../../../src/app';
import { prisma } from '../../helpers';

describe('POST /api/auth/login - Integration', () => {
  const testUser = {
    email: 'logintest@example.com',
    name: 'Login Test',
    password: 'securePassword123',
  };

  const mockUser = {
    id: '550e8400-e29b-41d4-a716-446655440002',
    email: testUser.email,
    name: testUser.name,
    role: 'user',
    subscriptionTier: 'none',
    passwordHash: '$2a$12$69fh9Q7XrPssjV5tTNvoK.4E4F2aKXaIDCbunb1jZgSSR9iaoAzdO',
    deletedAt: null,
  };

  beforeEach(() => {
    prisma.user.findUnique.mockReset();
    prisma.user.findUnique.mockResolvedValue(mockUser);
  });

  it('should return 200 with user and token on valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
    expect(res.body.user).toMatchObject({
      email: testUser.email,
      name: testUser.name,
      role: expect.any(String),
      subscriptionTier: expect.any(String),
    });
  });

  it('should return 401 for wrong password', async () => {
    prisma.user.findUnique.mockResolvedValue({
      ...mockUser,
      passwordHash: '$2a$12$invalidhash',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: 'wrongPassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('UNAUTHORIZED');
  });

  it('should return 401 for non-existent user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const res = await request(app).post('/api/auth/login').send({
      email: 'nonexistent@example.com',
      password: 'somePassword123',
    });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('UNAUTHORIZED');
  });

  it('should return 400 for invalid input', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'not-an-email',
      password: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});
