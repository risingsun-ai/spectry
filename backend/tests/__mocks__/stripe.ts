// @ts-nocheck
import { jest } from '@jest/globals';

const constructEvent = jest.fn().mockImplementation((payload, signature, secret) => {
  if (!signature || signature === 'invalid') {
    throw new Error('Invalid signature');
  }
  if (typeof payload === 'string') {
    try {
      return JSON.parse(payload);
    } catch (e) {
      throw new Error(`Invalid payload: ${String(e)}`);
    }
  }
  if (typeof payload === 'object' && payload !== null) {
    return payload;
  }
  throw new Error('Invalid payload');
});

const mockStripe = {
  webhooks: {
    constructEvent,
  },
  customers: {
    create: jest.fn().mockResolvedValue({ id: 'cus_mock_123' }),
  },
  checkout: {
    sessions: {
      create: jest.fn().mockResolvedValue({
        id: 'cs_mock_123',
        url: 'https://checkout.stripe.com/mock-session',
      }),
    },
  },
  billingPortal: {
    sessions: {
      create: jest.fn().mockResolvedValue({
        url: 'https://billing.stripe.com/mock-portal',
      }),
    },
  },
};

const Stripe = jest.fn().mockImplementation(() => mockStripe);
Stripe.webhooks = { constructEvent };

export default Stripe;
export { mockStripe };
