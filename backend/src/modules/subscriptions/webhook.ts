import Stripe from 'stripe';
import { Request, Response } from 'express';
import { env } from '../../config/env';
import { prisma } from '../../prisma/client';
import { logger } from '../../utils/logger';
import { updateSubscriptionFromWebhook, deleteSubscriptionFromWebhook } from './service';

const stripe = new Stripe(env.stripe.secretKey, { apiVersion: '2024-04-10' });

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const signature = req.headers['stripe-signature'] as string;

  if (!signature) {
    res.status(400).json({ error: 'Missing stripe signature', code: 'VALIDATION_ERROR' });
    return;
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, env.stripe.webhookSecret);
  } catch (err) {
    logger.error('Webhook signature verification failed', { error: String(err) });
    res.status(400).json({ error: 'Invalid signature', code: 'VALIDATION_ERROR' });
    return;
  }

  const existingEvent = await prisma.webhookEvent.findUnique({ where: { eventId: event.id } });
  if (existingEvent?.processed) {
    res.json({ received: true });
    return;
  }

  await prisma.webhookEvent.create({
    data: {
      eventId: event.id,
      type: event.type,
      payload: event.data.object as unknown as Record<string, unknown>,
      processed: false,
    },
  });

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId || '';
        const tier = subscription.metadata?.tier || '';
        if (userId) {
          await updateSubscriptionFromWebhook(subscription.id, tier, subscription.status, userId);
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId || '';
        if (userId) {
          await deleteSubscriptionFromWebhook(subscription.id, userId);
        }
        break;
      }
      case 'invoice.payment_succeeded':
      case 'invoice.payment_failed':
        logger.info('Invoice event received', { type: event.type, eventId: event.id });
        break;
      default:
        logger.info('Unhandled webhook event', { type: event.type });
    }

    await prisma.webhookEvent.update({
      where: { eventId: event.id },
      data: { processed: true },
    });
  } catch (err) {
    logger.error('Webhook processing failed', { eventId: event.id, error: String(err) });
  }

  res.json({ received: true });
}
