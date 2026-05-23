import request from 'supertest';
import { app } from '../../../src/app';

describe('POST /api/subscriptions - Contract', () => {
  it('should return 201 with checkout URL for valid tier', async () => {
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ email: 'sub-test@example.com', name: 'Sub Test', password: 'securePassword123' });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sub-test@example.com', password: 'securePassword123' });

    const token = loginRes.body.token;

    const res = await request(app)
      .post('/api/subscriptions')
      .set('Authorization', `Bearer ${token}`)
      .send({ tier: 'premium' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      checkoutUrl: expect.any(String),
      sessionId: expect.any(String),
    });
  });

  it('should return 400 for invalid tier', async () => {
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ email: 'sub-invalid@example.com', name: 'Sub Invalid', password: 'securePassword123' });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sub-invalid@example.com', password: 'securePassword123' });

    const token = loginRes.body.token;

    const res = await request(app)
      .post('/api/subscriptions')
      .set('Authorization', `Bearer ${token}`)
      .send({ tier: 'invalid_tier' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('should return 401 without authentication', async () => {
    const res = await request(app)
      .post('/api/subscriptions')
      .send({ tier: 'premium' });

    expect(res.status).toBe(401);
  });
});
