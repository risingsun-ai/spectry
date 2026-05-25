// @ts-nocheck
import request from 'supertest';
import { app } from '../../../src/app';
import { prisma } from '../../helpers';

describe('Stripe webhook handling - Integration', () => {
  beforeEach(() => {
    prisma.webhookEvent.findUnique.mockResolvedValue(null);
    prisma.webhookEvent.create.mockResolvedValue({
      eventId: 'evt_test_123',
      type: 'customer.subscription.updated',
      payload: { id: 'sub_test', metadata: { userId: 'test-uuid' } },
      processed: false,
    });
    prisma.webhookEvent.update.mockResolvedValue({
      eventId: 'evt_test_123',
      processed: true,
    });
    prisma.subscription.findFirst.mockResolvedValue(null);
    prisma.stripeCustomer.findUnique.mockResolvedValue(null);
    prisma.subscription.create.mockResolvedValue({ id: 'sub_mock_id' });
  });

  it('should return 200 for valid webhook event', async () => {
    const res = await request(app)
      .post('/api/webhooks/stripe')
      .set('Stripe-Signature', 'valid-signature')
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
