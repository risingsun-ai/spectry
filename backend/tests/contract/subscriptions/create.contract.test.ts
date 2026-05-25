// @ts-nocheck
import request from 'supertest';
import { app } from '../../../src/app';
import { prisma } from '../../helpers';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/config/env';

describe('POST /api/subscriptions - Contract', () => {
  const testUserId = '550e8400-e29b-41d4-a716-446655440006';
  let testToken: string;

  beforeEach(() => {
    testToken = jwt.sign(
      { sub: testUserId, email: 'sub-test@example.com', role: 'user', subscriptionTier: 'none' },
      env.jwt.secret,
      { expiresIn: '1h' },
    );
    prisma.user.findUnique.mockReset();
    prisma.subscription.findFirst.mockReset();
    prisma.stripeCustomer.findUnique.mockReset();
    prisma.stripeCustomer.create.mockReset();
    prisma.subscription.create.mockReset();
  });

  it('should return 201 with checkout URL for valid tier', async () => {
    prisma.subscription.findFirst.mockResolvedValue(null);
    prisma.stripeCustomer.findUnique.mockResolvedValue(null);
    prisma.stripeCustomer.create.mockResolvedValue({ id: 'cus_mock_123', userId: testUserId });
    prisma.subscription.create.mockResolvedValue({ id: 'sub_mock_id' });

    const res = await request(app)
      .post('/api/subscriptions')
      .set('Authorization', `Bearer ${testToken}`)
      .send({ tier: 'premium' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      checkoutUrl: expect.any(String),
      sessionId: expect.any(String),
    });
  });

  it('should return 400 for invalid tier', async () => {
    const res = await request(app)
      .post('/api/subscriptions')
      .set('Authorization', `Bearer ${testToken}`)
      .send({ tier: 'invalid_tier' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('should return 401 without authentication', async () => {
    const res = await request(app).post('/api/subscriptions').send({ tier: 'premium' });

    expect(res.status).toBe(401);
  });
});
