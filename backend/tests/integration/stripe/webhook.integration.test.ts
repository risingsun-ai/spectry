import request from 'supertest';
import { app } from '../../../src/app';

describe('Stripe webhook handling - Integration', () => {
  it('should return 200 for valid webhook event', async () => {
    const res = await request(app)
      .post('/api/webhooks/stripe')
      .set('Stripe-Signature', 'test-signature')
      .send({
        id: 'evt_test_123',
        type: 'customer.subscription.updated',
        data: { object: { id: 'sub_test', metadata: { userId: 'test-uuid' } } },
      });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ received: true });
  });

  it('should return 400 for missing signature', async () => {
    const res = await request(app)
      .post('/api/webhooks/stripe')
      .send({ id: 'evt_test', type: 'test' });

    expect(res.status).toBe(400);
  });
});
