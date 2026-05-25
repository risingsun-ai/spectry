// @ts-nocheck
import request from 'supertest';
import { app } from '../../../src/app';
import { prisma } from '../../helpers';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/config/env';

describe('GET /api/admin/users - Contract', () => {
  beforeEach(() => {
    prisma.user.findMany.mockReset();
    prisma.user.findUnique.mockReset();
  });

  it('should return 401 without authentication', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  it('should return 403 for non-admin user', async () => {
    const testUserId = '550e8400-e29b-41d4-a716-446655440007';
    const testToken = jwt.sign(
      { sub: testUserId, email: 'nonadmin@example.com', role: 'user', subscriptionTier: 'none' },
      env.jwt.secret,
      { expiresIn: '1h' },
    );

    prisma.user.findUnique.mockResolvedValue({
      id: testUserId,
      email: 'nonadmin@example.com',
      name: 'Non Admin',
      role: 'user',
      subscriptionTier: 'none',
    });

    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${testToken}`);

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });
});
