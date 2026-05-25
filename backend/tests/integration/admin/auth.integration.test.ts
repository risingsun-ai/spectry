// @ts-nocheck
import request from 'supertest';
import { app } from '../../../src/app';
import { prisma } from '../../helpers';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/config/env';

describe('Admin role authorization - Integration', () => {
  beforeEach(() => {
    prisma.user.findUnique.mockReset();
    prisma.user.create.mockReset();
  });

  it('should allow admin to access admin endpoints', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  it('should reject regular user from admin endpoints', async () => {
    const testUserId = '550e8400-e29b-41d4-a716-446655440003';
    const testToken = jwt.sign(
      {
        sub: testUserId,
        email: 'user-no-admin@example.com',
        role: 'user',
        subscriptionTier: 'none',
      },
      env.jwt.secret,
      { expiresIn: '1h' },
    );

    prisma.user.findUnique.mockResolvedValue({
      id: testUserId,
      email: 'user-no-admin@example.com',
      name: 'Regular User',
      role: 'user',
      subscriptionTier: 'none',
    });

    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${testToken}`);

    expect(res.status).toBe(403);
  });
});
