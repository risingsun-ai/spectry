import { Request, Response } from 'express';
import { createCheckoutSession, createPortalSession, getSubscriptionTiers } from './stripe';
import { logger } from '../../utils/logger';

export class SubscriptionController {
  async listTiers(_req: Request, res: Response): Promise<void> {
    const tiers = getSubscriptionTiers();
    res.json(tiers);
  }

  async createSubscription(req: Request, res: Response): Promise<void> {
    const { tier } = req.body;
    const userId = req.user!.sub;
    const email = req.user!.email;

    const result = await createCheckoutSession(userId, email, tier);
    logger.info('Checkout session created', { userId, tier });

    res.status(201).json(result);
  }

  async manageSubscription(req: Request, res: Response): Promise<void> {
    const userId = req.user!.sub;
    const portalUrl = await createPortalSession(userId);

    res.json({ portalUrl });
  }
}
