import Stripe from 'stripe';
import { env } from '../../config/env';
import { prisma } from '../../prisma/client';
import { logger } from '../../utils/logger';
import { ConflictError, NotFoundError } from '../../utils/errors';

const stripe = new Stripe(env.stripe.secretKey, { apiVersion: '2024-04-10' });

const TIER_PRICE_MAP: Record<string, string> = {
  basic: env.stripe.basicPriceId,
  standard: env.stripe.standardPriceId,
  premium: env.stripe.premiumPriceId,
};

export async function getOrCreateStripeCustomer(userId: string, email: string): Promise<string> {
  const existing = await prisma.stripeCustomer.findUnique({ where: { userId } });
  if (existing) return existing.stripeCustomerId;

  const customer = await stripe.customers.create({ email, metadata: { userId } });

  await prisma.stripeCustomer.create({
    data: { userId, stripeCustomerId: customer.id },
  });

  logger.info('Stripe customer created', { userId, stripeCustomerId: customer.id });
  return customer.id;
}

export async function createCheckoutSession(
  userId: string,
  email: string,
  tier: string,
): Promise<{ checkoutUrl: string; sessionId: string }> {
  const activeSub = await prisma.subscription.findFirst({
    where: { userId, status: 'active' },
  });
  if (activeSub) {
    throw new ConflictError('Active subscription exists');
  }

  const priceId = TIER_PRICE_MAP[tier];
  if (!priceId) {
    throw new NotFoundError('Price not found for tier');
  }

  const customerId = await getOrCreateStripeCustomer(userId, email);

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${env.frontend.url}/manage?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.frontend.url}/subscriptions`,
    metadata: { userId, tier },
  });

  return {
    checkoutUrl: session.url || '',
    sessionId: session.id,
  };
}

export async function createPortalSession(userId: string): Promise<string> {
  const stripeCustomer = await prisma.stripeCustomer.findUnique({ where: { userId } });
  if (!stripeCustomer) {
    throw new NotFoundError('Stripe customer not found');
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: stripeCustomer.stripeCustomerId,
    return_url: `${env.frontend.url}/manage`,
  });

  return session.url;
}

export function getSubscriptionTiers() {
  return {
    tiers: [
      {
        id: 'basic',
        name: 'Basic',
        price: 4.99,
        currency: 'USD',
        interval: 'month',
        features: ['Access to basic content', 'Comment on posts', 'Weekly newsletter'],
      },
      {
        id: 'standard',
        name: 'Standard',
        price: 9.99,
        currency: 'USD',
        interval: 'month',
        features: [
          'All Basic features',
          'Access to standard content',
          'Priority support',
          'Monthly Q&A sessions',
        ],
      },
      {
        id: 'premium',
        name: 'Premium',
        price: 19.99,
        currency: 'USD',
        interval: 'month',
        features: [
          'All Standard features',
          'Access to premium content',
          'No ads',
          'Early access to new content',
          'Direct messaging with authors',
        ],
      },
    ],
  };
}
