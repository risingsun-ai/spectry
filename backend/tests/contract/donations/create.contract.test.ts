import request from 'supertest';
import { app } from '../../../src/app';

describe('POST /api/donations - Contract', () => {
  it('should return 201 with donation data on valid input', async () => {
    const res = await request(app)
      .post('/api/donations')
      .send({
        donorName: 'John Doe',
        donorEmail: 'john@example.com',
        amount: 25.0,
        currency: 'USD',
        message: 'Great work!',
        isAnonymous: false,
      });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      donorName: 'John Doe',
      amount: 25.0,
    });
  });

  it('should return 400 for invalid amount', async () => {
    const res = await request(app)
      .post('/api/donations')
      .send({
        donorName: 'John',
        donorEmail: 'john@example.com',
        amount: -5,
      });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('should not require authentication', async () => {
    const res = await request(app)
      .post('/api/donations')
      .send({
        donorName: 'Anonymous',
        donorEmail: 'anon@example.com',
        amount: 10,
        isAnonymous: true,
      });

    expect(res.status).toBe(201);
  });
});
